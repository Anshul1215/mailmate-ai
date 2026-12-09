::: {align="center"}
# ✉️ MailMate AI

### Your AI-powered email writing assistant for Gmail

**Write better emails. Reply with context. Save time.**

MailMate AI is a Chrome extension that helps you draft new emails,
thoughtful replies, and follow-ups using simple instructions. When you
open a Gmail conversation, MailMate AI can read that conversation and
use its context to prepare a relevant draft.

![Status](https://img.shields.io/badge/status-early%20release-orange)
![Version](https://img.shields.io/badge/version-0.3.1-blue)
![Platform](https://img.shields.io/badge/platform-Google%20Chrome-brightgreen)
![Email](https://img.shields.io/badge/email-Gmail-red)
![AI](https://img.shields.io/badge/AI-Google%20Gemini-blue)
:::

------------------------------------------------------------------------

## 🌟 What is MailMate AI?

Writing emails can take time---especially when you need to respond
professionally, follow up with a client, or keep a long conversation
moving.

**MailMate AI makes that easier.** Open a Gmail conversation, tell it
what you want to say, and let AI prepare a draft based on the
conversation.

You stay in control: review, edit, and send the email yourself from
Gmail.

## ✨ Features

  -----------------------------------------------------------------------
  Feature                             What it does
  ----------------------------------- -----------------------------------
  📝 **New email writing**            Create an email draft from a short
                                      instruction.

  💬 **Context-aware replies**        Draft a reply using the currently
                                      open Gmail conversation.

  🔔 **Follow-up emails**             Prepare relevant follow-ups based
                                      on earlier messages and pending
                                      actions.

  🧠 **Conversation understanding**   Uses available messages in the open
                                      thread to understand the
                                      discussion.

  👤 **Sender identification**        Attempts to identify the signed-in
                                      Gmail account and distinguish its
                                      messages from other participants.

  🎨 **Writing tone**                 Choose from the tones available in
                                      the extension.

  📋 **Copy draft**                   Copy the generated email to your
                                      clipboard.

  📩 **Insert into Gmail**            Insert the generated draft into the
                                      Gmail reply editor.

  🔢 **Free usage counter**           Includes a local counter of 10
                                      generations per calendar month.
  -----------------------------------------------------------------------

> **You are always in control.** MailMate AI generates drafts; it does
> not automatically send emails.

## 🚀 How to use MailMate AI

### For a new email

1.  Open Gmail in Google Chrome.
2.  Click the MailMate AI extension icon.
3.  Enter an instruction, for example:
    `Write a professional email introducing our services to a potential client.`
4.  Choose the tone and email type available in the extension.
5.  Click **Generate email**.
6.  Review the draft, then copy it or insert it into Gmail.

### For a reply or follow-up

1.  Open the specific Gmail conversation you want to respond to.
2.  Open MailMate AI.
3.  Enter a simple instruction, for example:
    -   `Please write a polite follow-up.`
    -   `Reply professionally and answer their questions.`
    -   `Ask the client for an update on the proposal.`
4.  Click **Generate email**. The extension attempts to read the
    currently open conversation automatically.
5.  Review the generated draft carefully.
6.  Click **Insert** to place it in Gmail, or copy it manually.
7.  Send it yourself only after you are happy with the content.

### 💡 Example instruction

``` text
Please write a polite follow-up asking whether the client has reviewed our proposal.
```

You do not need to write the entire email yourself. Give MailMate AI a
clear instruction and, for contextual replies, keep the relevant Gmail
conversation open.

## 📥 Installation (manual)

MailMate AI is currently distributed as an unpacked Chrome extension
through this GitHub repository. It is **not currently listed on the
Chrome Web Store**.

### Install from this GitHub repository

1.  Open this repository on GitHub.

2.  Click the green **Code** button.

3.  Select **Download ZIP**.

4.  Extract the downloaded ZIP file to a folder on your computer.

5.  Open Google Chrome and go to:

    ``` text
    chrome://extensions
    ```

6.  Turn on **Developer mode** using the toggle in the top-right corner.

7.  Click **Load unpacked**.

8.  Select the extracted `mailmate-ai` folder---the folder that contains
    `manifest.json`.

9.  MailMate AI should now appear in your extensions list.

10. Open Gmail and pin the extension to your Chrome toolbar if you want
    quick access.

### 🔄 Updating the extension

1.  Download the latest repository ZIP.
2.  Extract it to a folder.
3.  Open `chrome://extensions`.
4.  Find MailMate AI and click **Reload** if you are using the same
    extension folder.
5.  If you extracted a new folder, use **Load unpacked** to load that
    folder instead.

Chrome may show a developer-mode notice for manually installed
extensions. This is expected for this installation method.

## ⚙️ How it works

MailMate AI uses three main parts:

1.  **Chrome extension** --- provides the user interface, reads the
    currently open Gmail conversation, and inserts the generated draft
    into Gmail.
2.  **Cloudflare Worker backend** --- receives the writing instruction
    and relevant conversation text, then communicates with the AI
    service.
3.  **Google Gemini API** --- generates the email draft based on the
    instruction and context supplied by the extension.

### Basic workflow

``` text
Open Gmail conversation
          ↓
Enter your instruction
          ↓
MailMate AI reads the open thread
          ↓
Request is sent to the backend
          ↓
Gemini generates an email draft
          ↓
Review, copy or insert into Gmail
          ↓
You decide whether to send
```

## 🔐 Privacy & data handling

Your email conversations can contain private information. Please read
this section before using MailMate AI.

### What information may be processed?

When you generate a contextual reply, the extension may process:

-   The instruction you enter.
-   The subject of the currently open Gmail conversation.
-   Message sender details available in that conversation.
-   Message dates and visible message content.
-   The selected tone and email type.

For a new email that does not use an open conversation, the extension
sends your writing instruction and selected options.

### Where does the information go?

For AI generation, the information is sent from the extension to the
MailMate AI backend hosted on Cloudflare. The backend sends the relevant
prompt to Google's Gemini API to generate the draft.

### What does the extension access?

The extension is designed to read the **currently open Gmail
conversation** when generating a contextual reply. It does not
intentionally search through your inbox or read unrelated conversations.

Gmail's interface and message-loading behavior can change. Some
collapsed or unavailable message content may not be captured.

### Does MailMate AI send emails?

**No.** MailMate AI only generates and inserts drafts. It does not click
Gmail's Send button or send emails automatically. You must review and
send every email yourself.

### Important privacy note

-   Do not use MailMate AI with confidential, regulated, or sensitive
    email content unless you have reviewed and accepted the data
    processing described above.
-   If you use a work or organization-managed Gmail account, check your
    organization's AI and data-handling policies first.
-   The current monthly usage counter is stored locally in Chrome. It is
    a convenience limit, not secure account-based enforcement.
-   This README describes the current intended data flow; it is not a
    substitute for a complete privacy policy or a formal data-retention
    statement.

A public privacy policy should be published and linked in the extension
listing before wider public distribution.

## 🛡️ Permissions explained

The extension requests permissions to support its functionality:

  -----------------------------------------------------------------------
  Permission / access                 Why it is needed
  ----------------------------------- -----------------------------------
  Gmail site access                   Read the currently open
                                      conversation and interact with the
                                      Gmail reply editor.

  `activeTab`                         Work with the Gmail tab you are
                                      currently using.

  `scripting`                         Run the conversation-reading and
                                      draft-insertion logic on the active
                                      Gmail page.

  `storage`                           Store the local monthly generation
                                      counter.

  Backend host access                 Send generation requests to the
                                      MailMate AI Cloudflare Worker.
  -----------------------------------------------------------------------

The exact permissions are defined in `manifest.json`. Review that file
before installing or distributing a build.

## 🧪 Current status & limitations

MailMate AI is an early release. The current version is intended for
testing and manual distribution.

-   🌐 **Email provider:** Gmail only.
-   🧭 **Browser:** Google Chrome.
-   📦 **Distribution:** Manual installation from GitHub; not currently
    on the Chrome Web Store.
-   🧵 **Conversation reading:** Limited to the currently open Gmail
    thread and the message content the extension can access.
-   👤 **Account detection:** Attempts to identify the signed-in Gmail
    account from Gmail's page. Gmail interface changes or account UI
    differences may affect detection.
-   🔢 **Usage limit:** 10 generations per calendar month, counted
    locally in the browser.
-   💳 **Payments and subscriptions:** Not currently included.
-   👥 **User accounts:** No customer login or account-based
    subscription management currently included.
-   📤 **Sending:** No automatic email sending.

AI-generated text can be incomplete or inaccurate. Always verify names,
facts, prices, dates, attachments, recipients, and commitments before
sending.

## 🧰 Troubleshooting

### MailMate AI cannot read the conversation

-   Make sure a Gmail conversation is open---not just the inbox.
-   Wait for the conversation to finish loading.
-   Expand collapsed messages if needed.
-   Try closing and reopening the extension.

### The generated reply uses the wrong sender's perspective

-   Confirm the correct Gmail account is signed in.
-   Check that Gmail's account/profile control is available.
-   Try reopening the conversation and generating again.
-   Review the draft before inserting or sending it.

### The draft does not appear in Gmail

-   Make sure the correct Gmail conversation is still open.
-   Click **Insert** again if the reply editor was only opened.
-   Check that the Gmail reply editor is visible.
-   You can use **Copy** and paste the draft manually if insertion does
    not work.

### Generation fails

-   Check your internet connection.
-   Try again after a short wait.
-   The backend and Gemini API must be available for generation to work.

## 🔒 Security for contributors and maintainers

-   **Never commit API keys, passwords, access tokens, or private
    credentials.**
-   Keep the Gemini API key in the Cloudflare Worker secret named
    `GEMINI_API_KEY`.
-   Do not put the Gemini API key in `popup.js`, `manifest.json`,
    screenshots, issues, or README examples.
-   Review all files before making the repository public.
-   Do not share real email conversations or personal information in
    public GitHub issues.

If you discover a security issue, avoid publishing credentials or
private data in a public issue. Contact the repository maintainer
privately.

## 🤝 Feedback & contributions

Have an idea, found a bug, or want to suggest an improvement?

-   Open a GitHub Issue with a clear description.
-   Include the steps to reproduce a problem.
-   Share screenshots only after removing email addresses, message
    content, and other private information.
-   Never post API keys, passwords, or confidential emails.

## 🗺️ Roadmap

Possible future improvements include:

-   🔐 Account-based sign-in and secure usage tracking.
-   💎 Free and premium subscription plans.
-   💳 Payment integration.
-   🌍 Chrome Web Store distribution.
-   🧾 A published privacy policy and clearer data-retention
    information.
-   ✍️ More writing controls and improved conversation handling.

These are planned possibilities, not features currently available.

## 📄 License

**No open-source license has been added yet.** Until a license is
selected and included in this repository, the project remains subject to
the copyright holder's default rights. Do not assume that public
visibility grants permission to reuse, modify, or redistribute the code.

------------------------------------------------------------------------

::: {align="center"}
### ✉️ MailMate AI

**Less time writing. More time getting things done.**

Made to make everyday email easier.
:::


---

## 👨‍💻 Creator

**Built by Anshul** ❤️

MailMate AI is an independent project created to make everyday email writing simpler.
