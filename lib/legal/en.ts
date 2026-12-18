// Legal pages, English. Translated by Codex from zh.ts, reviewed by Claude; draft pending the hotel's and its legal adviser's confirmation.
import type { Legal } from "./zh";

export const legalEn: Legal = {
  privacy: {
    intro:
      "This policy explains what personal data MEILI Resort Hotel Semporna (the “hotel” or “we”) collects through this website, how we use and protect it and what rights you have under Malaysia's Personal Data Protection Act 2010 (PDPA).",
    sections: [
      {
        h: "Who we are",
        p: ["MEILI Resort Hotel Semporna processes your personal data. Our address is 91300 Semporna, Sabah, Malaysia. Before launch, the hotel will add the name and contact details of the person you can contact about data protection."],
        list: [] as string[],
      },
      {
        h: "What data we collect",
        p: ["We collect only the information you enter in your inquiry."],
        list: [
          "How you would like us to address you and one way to contact you (mobile number, WeChat ID or email address).",
          "Your type of trip, travel dates or approximate month of travel, number of guests and the room type, package and experiences you would like.",
          "Anything you choose to add in the notes, such as your flight number, your children's ages or any dietary or mobility needs.",
          "Whether you agree to this policy, whether you wish to receive member updates and when you tick each box.",
        ],
      },
      {
        h: "What we do not collect",
        p: ["You do not need to register an account on this site. We do not collect payment details or identity document numbers. We do not use advertising or analytics tools to track your browsing."],
        list: [] as string[],
      },
      {
        h: "How we use your data",
        p: ["We use your data only for the following purposes."],
        list: [
          "To reply to your inquiry with a suggested itinerary and a quote.",
          "To arrange your room, transfers and itinerary once you decide to book.",
          "To send you member offers and seasonal deals if you tick the separate box to receive member updates. You can unsubscribe at any time.",
        ],
      },
      {
        h: "Giving and withdrawing consent",
        p: [
          "Before you submit an inquiry, you must tick the box to agree to this policy. You can withdraw your consent or ask us to stop sending you member updates at any time. Withdrawing consent does not affect any processing that has already taken place, but we may no longer be able to respond to your inquiry.",
        ],
        list: [] as string[],
      },
      {
        h: "Who can see your data",
        p: [
          "Hotel staff who handle bookings and reception can see your data, as can the service providers who host our website or deliver emails or push notifications for us. Service providers may process your data only on our instructions and must keep it confidential. We provide your data to the relevant authorities when the law requires us to do so. We do not sell your personal data.",
        ],
        list: [] as string[],
      },
      {
        h: "Cross-border transfers",
        p: [
          "Our website servers and service providers may be outside Malaysia. We transfer data only where the PDPA allows it and require recipients to provide a comparable level of protection. For visitors from mainland China, we also refer to the requirements of China's Personal Information Protection Law (PIPL). For visitors from the European Economic Area (EEA), we refer to the corresponding rights under the GDPR.",
        ],
        list: [] as string[],
      },
      {
        h: "How long we keep your data",
        p: [
          "If your inquiry does not lead to a booking, we keep it for no more than 24 months from our last contact with you. If it leads to a booking, we keep it in line with Malaysian legal requirements for accommodation and financial records. At the end of the retention period, we delete or anonymise the data. (The proposed retention periods are subject to the hotel's confirmation.)",
        ],
        list: [] as string[],
      },
      {
        h: "How we protect your data",
        p: ["The entire site uses encrypted connections (HTTPS). Only authorised staff can view inquiries. Both staff and service providers must keep your data confidential."],
        list: [] as string[],
      },
      {
        h: "Your rights",
        p: ["Under the PDPA, you have the following rights."],
        list: [
          "You can access the personal data we hold about you.",
          "You can ask us to correct inaccurate or incomplete data.",
          "You can withdraw your consent or ask us to stop using your data for direct marketing.",
          "You can complain about how we process your data. If you are dissatisfied with our response, you can complain to Malaysia's Personal Data Protection Commissioner.",
        ],
      },
      {
        h: "About the demo",
        p: [
          "This site is currently a demo. Inquiries are neither sent nor stored on any server. We temporarily save what you enter in your own browser for the current session only if you consent to storage under “Preferences”. It is cleared when you close the tab. See the Cookie Notice for details.",
        ],
        list: [] as string[],
      },
      {
        h: "Language versions and updates",
        p: [
          "This policy is available in Chinese, English and Malay. The hotel has yet to confirm which version takes precedence if the versions differ. When we update this policy, we will show the date on this page. We will post a notice on the site if there are significant changes.",
        ],
        list: [] as string[],
      },
    ],
  },
  cookies: {
    intro:
      "This site does not use cookies. We use only two types of local storage in your browser. Data in localStorage stays there after you close your browser. Data in sessionStorage is cleared when you close the tab. We do not use either for advertising or analytics or share the stored data with any third party. The table below lists every item this site uses.",
    table: {
      caption: "Local storage used on this site",
      cols: ["Name", "Where it is stored", "Category", "Purpose", "How long it is kept"],
      rows: [
        ["meili-consent", "localStorage", "Necessary", "Remembers your choices about storage", "Until you change your choices or clear your browser data"],
        ["meili-intro", "sessionStorage", "Necessary", "Remembers that the opening animation on the home page has already played during this visit so it does not play again", "Cleared when you close the tab"],
        ["meili-lang", "localStorage", "Preferences", "Remembers your chosen language so the site opens in that language the next time you visit the home page address", "Until you withdraw consent or clear your browser data"],
        ["meili-iq-trip, meili-iq-form", "sessionStorage", "Preferences", "Keeps your unsent inquiry draft when you reload the page", "Cleared when you close the tab, submit the inquiry or withdraw consent"],
      ],
    },
    sections: [
      {
        h: "Third-party content",
        p: [
          "Google Maps does not load by default on the “Location and transport” page. After you click “Load Google Maps”, Google may set its own cookies in your browser. Google's privacy policy applies to those cookies. If you do not click, the map will not load.",
        ],
        list: [] as string[],
      },
      {
        h: "How to change your choices",
        p: ["You can change your choices at any time below or by clicking “Cookie settings” in the footer. If you withdraw consent for “Preferences”, we immediately delete the corresponding stored data. You can also clear this site's data in your browser settings."],
        list: [] as string[],
      },
    ],
    prefsH: "Your choices",
  },
  terms: {
    intro: "Welcome to the MEILI Resort Hotel Semporna website. By using this site, you agree to the following terms.",
    sections: [
      {
        h: "Website content",
        p: ["This site describes the hotel's room types, packages, experiences and facilities. The content is based on information from the hotel and may change at any time. The advisor's written confirmation determines the specific arrangements."],
        list: [] as string[],
      },
      {
        h: "Prices",
        p: [
          "We do not publish room rates on this site. An advisor quotes rates based on your dates and number of guests. Prices for experiences are the hotel's listed prices in Malaysian ringgit. Amounts in RMB are rough estimates based on exchange rates and are for reference only. They do not constitute a quote. The advisor's written quote and confirmation letter determine the final price.",
        ],
        list: [] as string[],
      },
      {
        h: "An inquiry is not a booking",
        p: ["Submitting an inquiry does not create a booking. A booking takes effect once you accept the quote and pay the deposit. The terms in the confirmation letter apply, including those on payment, cancellation and changes of dates."],
        list: [] as string[],
      },
      {
        h: "Images",
        p: ["All images currently on this site are AI-generated illustrations. They do not depict the actual rooms, views or services. Each image is labelled. We will replace them one by one as images taken at the hotel become available."],
        list: [] as string[],
      },
      {
        h: "Intellectual property",
        p: ["The text, design and images on this site belong to the hotel or its licensors. You may not copy them or use them for commercial purposes without written permission."],
        list: [] as string[],
      },
      {
        h: "Third-party links",
        p: ["This site links to third-party websites such as Google Maps. Those third parties are responsible for the content and privacy practices of their sites."],
        list: [] as string[],
      },
      {
        h: "Limits of liability",
        p: ["We do our best to keep the information on this site accurate and up to date, but we cannot guarantee that the site will be free of errors or interruptions. To the extent the law allows, we are not liable for indirect losses resulting from the use of information on this site."],
        list: [] as string[],
      },
      {
        h: "Governing law",
        p: ["Malaysian law governs these terms. The hotel has yet to confirm which courts have jurisdiction over disputes."],
        list: [] as string[],
      },
      {
        h: "Changes to these terms",
        p: ["We may change these terms. When we do, we will show the date on this page. If you continue to use this site after a change, you accept the revised terms."],
        list: [] as string[],
      },
    ],
  },
  accessibility: {
    intro: "We want everyone to be able to browse this site and submit an inquiry with ease. This includes visitors who use a screen reader, rely on a keyboard alone or are sensitive to motion.",
    sections: [
      {
        h: "Our goal",
        p: ["We design and check this site against the Web Content Accessibility Guidelines (WCAG 2.2 level AA)."],
        list: [] as string[],
      },
      {
        h: "What we have done",
        p: [""],
        list: [
          "You can use every feature with a keyboard alone. Each page starts with a “Skip to main content” link. Keyboard focus is always visible.",
          "Every image has a text description. Decorative graphics are hidden from screen readers.",
          "When you turn on “Reduce motion” in your system settings, the opening animation, scroll animations and smooth scrolling are all disabled.",
          "Every form field has a label. If there is an error, we tell you where it is and how to fix it. You can jump straight to it with one click.",
          "We check the contrast between text and background against level AA requirements.",
          "Pages in all three languages identify their language so screen readers use the appropriate voice.",
        ],
      },
      {
        h: "Known limitations",
        p: [""],
        list: [
          "The “A day here” section on the home page advances as you scroll. If you use a screen reader or keyboard, you can switch between times of day using the tabs at the top or select “Skip this section”.",
          "The “Location and transport” page embeds a map from Google Maps. This is third-party content. Its accessibility is outside our control. The page also gives the route and journey times in text.",
          "The English and Malay translations are still awaiting review by native speakers.",
        ],
      },
      {
        h: "How we check the site",
        p: ["After each change, we run automated checks with axe on every page at both mobile and desktop widths. We also go through the main tasks manually using a keyboard. We last checked the site in December 2026."],
        list: [] as string[],
      },
      {
        h: "Feedback",
        p: ["Please tell us if you have difficulty using this site. The hotel will add a formal feedback channel before launch. Until then, you can tell us in the notes section of your inquiry. We will reply as soon as possible."],
        list: [] as string[],
      },
    ],
  },
};
