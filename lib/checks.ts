/**
 * The checks a scan runs, in the order a result shows them.
 *
 * Each one points at the paragraph of the government's guidance on the
 * subscription contract rules that it comes from. METHOD.md is the public
 * description of the same list; keep the two in step.
 */

export const METHOD_VERSION = "0.2";

export type KeyFactId =
  | "renews"
  | "minimum_period"
  | "trial_terms"
  | "price_and_frequency"
  | "monthly_equivalent"
  | "minimum_total"
  | "price_changes"
  | "how_to_end"
  | "notice_to_end"
  | "reminders"
  | "cooling_off";

export type KeyFact = {
  id: KeyFactId;
  /** Shown as the row heading on a result. */
  label: string;
  /** What the model is asked to look for. */
  lookFor: string;
  /** "always": every subscription must state it. "if_it_applies": only when the contract has that feature. */
  needed: "always" | "if_it_applies";
  /** Shown when a fact that only sometimes applies is not on the page. */
  onlyIf?: string;
  rule: string;
};

export const KEY_FACTS: KeyFact[] = [
  {
    id: "renews",
    label: "That it carries on until the customer ends it",
    lookFor:
      "A statement that the subscription renews or continues automatically, and the customer keeps being charged, unless they end it.",
    needed: "always",
    rule: "Annex A, item 1",
  },
  {
    id: "price_and_frequency",
    label: "How much each payment is and how often it's taken",
    lookFor:
      "The amount of each payment (or how it is worked out) together with how often it is taken, e.g. £9.99 a month.",
    needed: "always",
    rule: "Annex A, item 4",
  },
  {
    id: "trial_terms",
    label: "What happens when the trial or introductory price ends",
    lookFor:
      "For a free or discounted trial or introductory price: that it turns into a charge (or a higher charge) unless ended, when that first full charge is taken, and how much it is.",
    needed: "if_it_applies",
    onlyIf: "Needed only if there is a free trial or an introductory price.",
    rule: "Annex A, item 3",
  },
  {
    id: "monthly_equivalent",
    label: "The monthly equivalent, when payments aren't monthly",
    lookFor:
      "Where payments are not monthly (e.g. yearly or quarterly), the equivalent cost per month.",
    needed: "if_it_applies",
    onlyIf: "Needed only if payments are taken less or more often than monthly.",
    rule: "Annex A, item 5",
  },
  {
    id: "minimum_total",
    label: "The least the customer will pay in total",
    lookFor:
      "The minimum total amount the customer is committing to pay under the contract (for example the total over a minimum term, or a clear statement that only the first payment is committed).",
    needed: "always",
    rule: "Annex A, item 6",
  },
  {
    id: "minimum_period",
    label: "Any minimum period before the customer can leave",
    lookFor:
      "Any minimum term or period during which the customer cannot end the contract.",
    needed: "if_it_applies",
    onlyIf: "Needed only if there is a minimum term.",
    rule: "Annex A, item 2",
  },
  {
    id: "price_changes",
    label: "Any right to change the price or how often it's charged",
    lookFor:
      "Any right the trader keeps to change the amount or frequency of payments, with details.",
    needed: "if_it_applies",
    onlyIf: "Needed only if the terms let the price or payment dates change.",
    rule: "Annex A, item 7",
  },
  {
    id: "how_to_end",
    label: "How to end the subscription",
    lookFor:
      "How the customer ends the subscription, including any contact details or address they need to do it.",
    needed: "always",
    rule: "Annex A, item 8",
  },
  {
    id: "notice_to_end",
    label: "Any notice the customer has to give",
    lookFor:
      "Any notice period the customer must give to end the contract.",
    needed: "if_it_applies",
    onlyIf: "Needed only if notice is required.",
    rule: "Annex A, item 9",
  },
  {
    id: "reminders",
    label: "When renewal reminders will be sent",
    lookFor:
      "When the customer will be sent reminder notices before a renewal payment (the timeframe).",
    needed: "always",
    rule: "Annex A, item 10",
  },
  {
    id: "cooling_off",
    label: "The cooling-off right, in brief",
    lookFor:
      "A short statement of the right to cancel in a cooling-off period (14 days), or how that right can be lost, pointing to fuller details.",
    needed: "always",
    rule: "Annex A, item 11",
  },
];

export const EXIT_RULES = {
  instructions: {
    label: "Instructions for leaving are published",
    rule: "Section 4.5.3",
  },
  onlineRoute: {
    label: "There's an online way to leave",
    rule: "Section 4.5.3",
  },
  barriers: {
    label: "Steps that would slow a customer down",
    rule: "Sections 4.5.2 and 4.5.4",
  },
} as const;

export const GUIDANCE_URL =
  "https://assets.publishing.service.gov.uk/media/6b198c6032c9f5eec411ecb6/subscription-contracts-rules-guidance.pdf";

export const REPO_URL = "https://github.com/jambone23/exitmark";

/**
 * The company that runs Exitmark. UK company law requires a company's website
 * to give its registered name, number, place of registration and registered
 * office (Company, LLP and Business (Names and Trading Disclosures)
 * Regulations 2015, regs 24 and 25). Taken from the Companies House register.
 */
export const OPERATOR = {
  name: "Insufficient Data Limited",
  number: "17601488",
  registeredIn: "England and Wales",
  registeredOffice: "71-75 Shelton Street, Covent Garden, London WC2H 9JQ",
} as const;
