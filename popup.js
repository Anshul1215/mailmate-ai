/*
 * MailMate AI – Email & Reply Writer
 * Built by Anshul.
 * Keep API credentials on the Cloudflare Worker; never place Gemini keys here.
 */


const API_URL = "https://mailmate-ai-backend.anshulkashyap76.workers.dev/";
const FREE_LIMIT = 10;

const promptEl = document.getElementById("prompt");
const toneEl = document.getElementById("tone");
const typeEl = document.getElementById("emailType");
const generateBtn = document.getElementById("generateBtn");
const statusEl = document.getElementById("status");
const resultSection = document.getElementById("resultSection");
const resultEl = document.getElementById("result");
const usageEl = document.getElementById("usage");
const readEmailBtn = document.getElementById("readEmailBtn");
const insertBtn = document.getElementById("insertBtn");

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#c0392b" : "#5d687c";
}

function currentMonthKey() {
  const now = new Date();
  return `mailmate_usage_${now.getFullYear()}_${String(now.getMonth() + 1).padStart(2, "0")}`;
}

async function getUsage() {
  const key = currentMonthKey();
  const stored = await chrome.storage.local.get(key);
  return Number(stored[key] || 0);
}

async function updateUsageDisplay() {
  const used = await getUsage();
  const remaining = Math.max(0, FREE_LIMIT - used);

  usageEl.textContent =
    `Free plan: ${remaining} of ${FREE_LIMIT} generations remaining this month`;

  generateBtn.disabled = remaining <= 0;

  if (remaining <= 0) {
    generateBtn.textContent = "Monthly limit reached";
  } else if (generateBtn.textContent === "Monthly limit reached") {
    generateBtn.textContent = "Generate email";
  }
}

async function getActiveGmailTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  if (
    !tab ||
    !tab.url ||
    !tab.url.startsWith("https://mail.google.com/")
  ) {
    throw new Error("Open Gmail in the active tab, then try again.");
  }

  return tab;
}

// Read the currently open Gmail conversation and identify the account owner.
async function readCurrentConversation() {
  const tab = await getActiveGmailTab();

  const results = await chrome.scripting.executeScript({
    target: { tabId: tab.id },

    func: async () => {
      const visible = el =>
        !!(el && el.getClientRects().length);

      const wait = ms =>
        new Promise(resolve => setTimeout(resolve, ms));

      const main = document.querySelector("div[role='main']");

      if (!main) {
        return { found: false };
      }

      const subjectElement = main.querySelector("h2.hP");

      if (!subjectElement) {
        return { found: false };
      }

      const subject = subjectElement.innerText.trim();

      // Detect the signed-in Gmail account from the Google Account control.
      let accountEmail = "";

      const accountControls = [
        ...document.querySelectorAll(
          '[aria-label*="Google Account"], [title*="Google Account"]'
        )
      ];

      for (const el of accountControls) {
        const label = [
          el.getAttribute("aria-label") || "",
          el.getAttribute("title") || "",
          el.getAttribute("data-email") || ""
        ].join(" ");

        const match = label.match(
          /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i
        );

        if (match) {
          accountEmail = match[0].toLowerCase();
          break;
        }
      }

      // Try additional account-related elements if needed.
      if (!accountEmail) {
        const profileControls = [
          ...document.querySelectorAll(
            '[data-email], [email]'
          )
        ];

        for (const el of profileControls) {
          const email =
            el.getAttribute("data-email") ||
            el.getAttribute("email") ||
            "";

          if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            accountEmail = email.toLowerCase();
            break;
          }
        }
      }

      // Find messages only inside the currently open conversation.
      let cards = [...main.querySelectorAll(".adn")]
        .filter(visible);

      if (!cards.length) {
        return { found: false, subject, accountEmail };
      }

      // Expand collapsed messages where possible.
      for (const card of cards) {
        if (card.querySelector(".a3s")) continue;

        const expandButton = card.querySelector(".h7, .ajR");

        if (expandButton && visible(expandButton)) {
          expandButton.click();
          await wait(250);
        }
      }

      cards = [...main.querySelectorAll(".adn")]
        .filter(visible);

      const messages = [];

      for (const card of cards) {
        const senderElement = card.querySelector(".gD");

        const senderEmail = (
          senderElement?.getAttribute("email") || ""
        ).toLowerCase();

        const sender =
          senderElement?.innerText?.trim() ||
          senderEmail ||
          "Unknown sender";

        const dateElement = card.querySelector(".g3");

        const date =
          dateElement?.getAttribute("title") ||
          dateElement?.innerText?.trim() ||
          "";

        const body = card.querySelector(".a3s");

        const content = body && visible(body)
          ? body.innerText.trim()
          : "";

        if (content) {
          messages.push({
            sender,
            senderEmail,
            date,
            content,
            isFromAccount:
              !!accountEmail &&
              !!senderEmail &&
              senderEmail === accountEmail
          });
        }
      }

      return {
        found: messages.length > 0,
        subject,
        accountEmail,
        messages
      };
    }
  });

  return results?.[0]?.result || { found: false };
}

function formatConversation(info) {
  const messages = info.messages || [];

  return messages.map((message, index) => {
    const senderType = message.isFromAccount
      ? "GMAIL ACCOUNT OWNER (YOU)"
      : "OTHER PARTICIPANT";

    return [
      `MESSAGE ${index + 1}`,
      `SENDER: ${message.sender}`,
      `SENDER EMAIL: ${message.senderEmail || "Not available"}`,
      `SENDER ROLE: ${senderType}`,
      message.date ? `DATE: ${message.date}` : "",
      "MESSAGE CONTENT:",
      message.content
    ].filter(Boolean).join("\n");
  }).join("\n\n------------------------------\n\n");
}

// Optional manual reading button.
readEmailBtn.addEventListener("click", async () => {
  readEmailBtn.disabled = true;
  setStatus("Reading the currently open conversation...");

  try {
    const info = await readCurrentConversation();

    if (!info.found) {
      throw new Error(
        "No visible conversation messages found. Open a Gmail conversation and expand its messages."
      );
    }

    if (!info.accountEmail) {
      throw new Error(
        "Could not identify your Gmail account. Please click your Google profile picture in Gmail and try again."
      );
    }

    setStatus(
      `Found ${info.messages.length} messages. Gmail account identified.`
    );

  } catch (error) {
    setStatus(error.message || "Could not read the conversation.", true);
  } finally {
    readEmailBtn.disabled = false;
  }
});

// Generate using the currently open Gmail conversation.
generateBtn.addEventListener("click", async () => {
  const userInstruction = promptEl.value.trim();

  if (!userInstruction) {
    setStatus("Please tell MailMate what to write.", true);
    promptEl.focus();
    return;
  }

  const used = await getUsage();

  if (used >= FREE_LIMIT) {
    await updateUsageDisplay();
    setStatus("You've used all 10 free generations this month.", true);
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = "Generating...";
  setStatus("Checking the open Gmail conversation...");
  resultSection.hidden = true;

  try {
    let conversationPrompt = userInstruction;
    let detectedConversation = false;

    const info = await readCurrentConversation();

    if (info.found) {
      detectedConversation = true;

      if (!info.accountEmail) {
        throw new Error(
          "Could not identify your Gmail account. Please click your Google profile picture in Gmail and try again."
        );
      }

      const conversation = formatConversation(info);

      conversationPrompt = `
USER'S REQUEST:
${userInstruction}

CURRENTLY OPEN GMAIL CONVERSATION:
Subject: ${info.subject || "No subject"}

SIGNED-IN GMAIL ACCOUNT:
${info.accountEmail}

IMPORTANT SENDER IDENTIFICATION:
The Gmail account above belongs to the person for whom this email is being drafted.

Messages marked "GMAIL ACCOUNT OWNER (YOU)" were sent by the account owner.
Messages marked "OTHER PARTICIPANT" were sent by other people.

Use these sender labels and exact email addresses to distinguish the participants.
Do not confuse the client with the Gmail account owner.

FULL CONVERSATION:
${conversation}

YOUR TASK:
Write the requested email from the Gmail account owner's perspective.

SENDER RULES:
- The Gmail account owner is the person writing this email.
- The other participants are recipients.
- Never write from another participant's perspective.
- Address the appropriate recipient using their actual name when available.
- Do not assume or invent the account owner's personal name.
- Do not force a signature or invent a sender name.
- Only use a signature if the conversation provides a reliable one.

IF THE USER REQUESTS A FOLLOW-UP:
- Continue naturally from the account owner's previous communication.
- Mention relevant agreed details and pending actions.
- Make the follow-up specific to this conversation.
- Do not repeat information unnecessarily.

IF THE USER REQUESTS A REPLY:
- Respond to the latest incoming message.
- Answer actual questions and requests.
- Use earlier messages for context.

Write a natural, professional and specific email.
Never use placeholders when real details are available.
Do not create a generic template.
Return only the final email.
`;
    } else {
      const replyIntent =
        /reply|follow[\s-]?up|respond|response to this|this email|this conversation/i
          .test(userInstruction) ||
        ["Reply", "Follow-up email", "Professional response"]
          .includes(typeEl.value);

      if (replyIntent) {
        throw new Error(
          "I couldn't read this Gmail conversation. Open the email thread and expand its messages, then try again."
        );
      }
    }

    setStatus(
      detectedConversation
        ? "Conversation and Gmail account identified. Writing your reply..."
        : "Writing your email..."
    );

    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        prompt: conversationPrompt,
        tone: toneEl.value,
        emailType: detectedConversation
          ? "Reply / Follow-up"
          : typeEl.value
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "The AI service returned an error.");
    }

    if (!data.result) {
      throw new Error("No draft was returned. Please try again.");
    }

    resultEl.value = data.result;
    resultSection.hidden = false;

    const key = currentMonthKey();

    await chrome.storage.local.set({
      [key]: used + 1
    });

    await updateUsageDisplay();

    setStatus(
      detectedConversation
        ? "Reply generated from your Gmail account's perspective. Please review it."
        : "Your email draft is ready."
    );

  } catch (error) {
    setStatus(error.message || "Could not generate your email.", true);

  } finally {
    const count = await getUsage();

    generateBtn.disabled = count >= FREE_LIMIT;
    generateBtn.textContent =
      count >= FREE_LIMIT ? "Monthly limit reached" : "Generate email";
  }
});

// Copy generated email.
document.getElementById("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultEl.value);
    setStatus("Copied to clipboard.");
  } catch {
    resultEl.select();
    document.execCommand("copy");
    setStatus("Copied to clipboard.");
  }
});

// Open Gmail's Reply box and insert the generated draft.
insertBtn.addEventListener("click", async () => {
  const draft = resultEl.value.trim();

  if (!draft) {
    setStatus("Generate an email first.", true);
    return;
  }

  insertBtn.disabled = true;
  setStatus("Opening Gmail reply box...");

  try {
    const tab = await getActiveGmailTab();

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      args: [draft],

      func: async (text) => {
        const visible = el =>
          !!(el && el.getClientRects().length);

        const wait = ms =>
          new Promise(resolve => setTimeout(resolve, ms));

        const findEditors = () =>
          [...document.querySelectorAll(
            '[contenteditable="true"][role="textbox"], [contenteditable="true"]'
          )].filter(visible);

        const insertDraft = editor => {
          editor.focus();

          const selection = window.getSelection();
          const range = document.createRange();

          range.selectNodeContents(editor);
          range.collapse(false);

          selection.removeAllRanges();
          selection.addRange(range);

          document.execCommand("insertText", false, text);

          editor.dispatchEvent(new InputEvent("input", {
            bubbles: true,
            inputType: "insertText",
            data: text
          }));

          return true;
        };

        let editors = findEditors();

        if (!editors.length) {
          const buttons = [
            ...document.querySelectorAll(
              'button[aria-label], div[role="button"][aria-label], button[title], div[role="button"][title]'
            )
          ].filter(visible);

          let replyButton = buttons
            .filter(el => {
              const label =
                el.getAttribute("aria-label") ||
                el.getAttribute("title") ||
                "";

              return /^reply$/i.test(label.trim());
            })
            .slice(-1)[0];

          if (!replyButton) {
            const replyText = [...document.querySelectorAll("span")]
              .filter(visible)
              .filter(el => el.innerText.trim() === "Reply");

            replyButton = replyText
              .map(el => el.closest('[role="button"], button') || el)
              .slice(-1)[0];
          }

          if (!replyButton) return "no-reply";

          replyButton.click();

          for (let i = 0; i < 15; i++) {
            await wait(200);
            editors = findEditors();
            if (editors.length) break;
          }
        }

        if (!editors.length) return "reply-opened";

        insertDraft(editors[editors.length - 1]);

        return "inserted";
      }
    });

    const outcome = results?.[0]?.result;

    if (outcome === "inserted") {
      setStatus("Reply inserted into Gmail! Review it before sending.");
    } else if (outcome === "reply-opened") {
      setStatus("Gmail reply box opened. Click Insert in Gmail again.");
    } else {
      setStatus("Could not find the Reply button.", true);
    }

  } catch (error) {
    setStatus(error.message || "Could not insert into Gmail.", true);
  } finally {
    insertBtn.disabled = false;
  }
});

updateUsageDisplay().catch(() => {
  usageEl.textContent = "Free plan: usage counter unavailable";
});
