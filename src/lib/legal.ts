// Plain-language policy texts. They are general templates, not jurisdiction-specific legal advice.
const CORE = `## Key points about our services

1. **Bravonic Coreteam is not a literary agency.**
2. We **do not represent authors** unless a separate, legitimate representation agreement exists.
3. **Literary agents and publishers are independent third parties.**
4. Agents and publishers featured on this website are **not automatically Bravonic partners or endorsers**.
5. A **submission-readiness assessment is not an agent's approval or endorsement**.
6. **Independent specialist introductions are free.**
7. Independent specialists **set their own fees** and work under separate arrangements with you.
8. **Literary-agent research is a separate paid Bravonic service.**
9. Payment for research **is not payment to a literary agent** and does not buy access to representation.
10. **No literary representation, publishing contract, acceptance, book sales or financial outcome is guaranteed.**`;

export const LEGAL_CONTENT: Record<string, { title: string; intro: string; body: string }> = {
  "privacy-policy": {
    title: "Privacy Policy",
    intro: "How we collect, use and protect the personal information you share with us.",
    body: `## Information we collect
- **Account details** you provide when registering, such as your name and email address.
- **Profile and book details** such as country, website, book title, genre, word count and descriptions.
- **Documents you upload**, such as manuscripts, query letters, synopses and submission guidelines.
- **Enquiries and feedback** you send through our forms.
- **Basic technical data** needed to keep the website secure and working.

## How we use it
We use your information to provide the services you request — for example, to carry out a submission-readiness assessment, prepare a quotation, deliver research, arrange a specialist introduction you have asked for, or reply to an enquiry. We do not sell your personal information.

## Sharing
We share information only where needed to deliver a service you requested (for example, with an independent specialist **after you ask for an introduction**), with service providers who host our website and data, or where required by law.

## Storage and security
Uploaded documents are stored in private storage and are accessible only to you and authorised Bravonic staff. See our Confidentiality and File Handling Policy.

## Your choices
You can view and update your profile in the client portal, delete documents you uploaded, and contact us to request access to, correction of or deletion of your information.

## Changes
We may update this policy. The latest version will always be published on this page.`,
  },
  "terms-and-conditions": {
    title: "Terms and Conditions",
    intro: "The terms that apply when you use this website and our services.",
    body: `## Using this website
By using this website you agree to these terms. Content is provided for general information and may change without notice.

## Accounts
You are responsible for keeping your login details secure and for the accuracy of the information you provide.

## Our services
Our services are described on this website. Paid services are carried out under an agreed scope and quotation. Free services, such as the submission-readiness assessment and specialist introductions, carry no obligation.

${CORE}

## Your content
You keep all rights in the materials you upload. You give us permission to store and review them only to provide the services you request.

## Liability
We provide our services with reasonable care and skill. Decisions made by literary agents, publishers, retailers and independent specialists are outside our control.

## Third-party links
Links to agent, publisher, retailer and other external websites are provided for convenience. We are not responsible for their content or practices.`,
  },
  "cookie-policy": {
    title: "Cookie Policy",
    intro: "How this website uses cookies and similar technologies.",
    body: `## What we use
This website uses essential browser storage to keep you signed in to the client portal and to keep the website secure and working correctly.

## Analytics and marketing
We do not currently use advertising cookies. If we introduce analytics or marketing tools, we will update this page and, where required, ask for your consent.

## Managing cookies
You can clear or block cookies in your browser settings. Blocking essential storage will prevent you from signing in to the client portal.`,
  },
  "refund-and-cancellation-policy": {
    title: "Refund and Cancellation Policy",
    intro: "How cancellations and refunds work for paid Bravonic services.",
    body: `## Free services
Free submission-readiness assessments and independent specialist introductions can be cancelled at any time by contacting us.

## Paid services
Paid services, such as literary-agent research, begin only after you accept a written quotation. The quotation will set out the scope, timeline and any applicable cancellation terms.

## Cancelling paid work
- **Before work begins:** contact us to cancel; any payment made for that work will be refunded.
- **After work has begun:** we will explain what has been completed and agree any partial refund in line with the accepted quotation.

## Independent specialists
Fees charged by independent specialists are agreed directly between you and the specialist. Their own cancellation and refund terms apply.

## Outcomes
Because no representation, publishing contract, acceptance or sales outcome is ever guaranteed, refunds are not based on the response of agents or publishers.`,
  },
  "service-agreement": {
    title: "Service Agreement",
    intro: "The general basis on which Bravonic Coreteam provides its services.",
    body: `## Scope
Each paid service is defined in a quotation shared in your client portal. Work begins once you accept the quotation.

## What we provide
- Guidance and information about publishing pathways.
- Submission-readiness assessments that compare your materials with the requirements **you** provide.
- Literary-agent research based on publicly available information.
- Support with submission materials, where agreed.
- Free introductions to independent specialists, on request.

${CORE}

## Your responsibilities
Provide accurate information, the materials needed for the agreed work, and timely responses to questions.

## Communication
Project updates, messages, quotations, invoices and deliverables are shared through the client portal.`,
  },
  "confidentiality-and-file-handling": {
    title: "Confidentiality and File Handling Policy",
    intro: "How we protect your manuscripts, unpublished work and personal information.",
    body: `## Confidential by default
Manuscripts, unpublished books, query letters, synopses, proposals and personal information are treated as confidential.

## Private storage
- Files you upload are stored in **private storage** — they are never publicly accessible.
- Each author can access **only their own files**.
- Authorised Bravonic staff can access files only to provide the services you requested.

## Sharing
We never share your materials with agents, publishers or specialists without your explicit request.

## Retention and deletion
You can delete documents you uploaded from your client portal at any time, or ask us to remove your files and account data.

## Your rights in your work
Uploading your work does not transfer any rights to us. You remain the owner of your writing.`,
  },
  "independent-specialist-disclaimer": {
    title: "Independent Specialist Disclaimer",
    intro: "Important information about independent specialist introductions.",
    body: `## How introductions work
At your request, Bravonic Coreteam may introduce you to an independent professional — such as an editor, proofreader, formatter or consultant — whose skills appear to match your needs.

## Please note
- The introduction from Bravonic Coreteam is **free**.
- Specialists are **independent professionals**. They are not automatically employees or representatives of Bravonic Coreteam.
- Specialists **set their own fees**.
- Any paid work is **agreed directly between you and the specialist**, under their own terms.
- You are **free to decline** an introduction or choose another professional.

## Responsibility
We take care in making introductions, but the specialist is responsible for the work they agree to deliver. Review their terms before you engage them.`,
  },
  "publishing-and-literary-agent-disclaimer": {
    title: "Publishing and Literary-Agent Disclaimer",
    intro: "What Bravonic Coreteam is — and is not — in relation to agents and publishers.",
    body: `${CORE}

## Featured information
Author, book, agent, agency, publisher and imprint information shown on this website is drawn from publicly available sources and published only after verification. These examples help authors understand the publishing industry. They do not represent Bravonic Coreteam clients, partnerships or endorsements.

## Assessments
Our submission-readiness assessment compares your materials with the guidelines you provide. It does not mean an agent or publisher has reviewed, approved or endorsed your work.

## General information
Content on this website is general information, not legal, financial or professional advice. For contract questions, consult a qualified professional.`,
  },
};
