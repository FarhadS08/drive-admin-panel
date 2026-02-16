import TeacherDashboardHeader from '../components/TeacherDashboardHeader';

const POLICY_SECTIONS = [
  {
    title: "1. მომსახურების პოლიტიკა",
    paragraphs: [
      "Drive პლატფორმა აკავშირებს ინსტრუქტორებსა და მოსწავლეებს ავტომობილის მართვის სწავლების სერვისისთვის.",
      "ინსტრუქტორი ვალდებულია შეასრულოს აპლიკაციაში მითითებული გრაფიკი, დროულად გამოცხადდეს და მომსახურება გაუწიოს მოსწავლეს პროფესიონალურად."
    ]
  },
  {
    title: "2. ანაზღაურება და ფინანსური პირობები",
    paragraphs: [
      "ინსტრუქტორი ანაზღაურებას იღებს მოსწავლისგან/პლატფორმის გავლით შესაბამისი გაკვეთილის დასრულების შემდეგ.",
      "45-წუთიანი გაკვეთილის ღირებულება არ უნდა აღემატებოდეს 50 ლარს, თუ სხვა პირობა წინასწარ არ არის შეთანხმებული."
    ]
  },
  {
    title: "3. პასუხისმგებლობა",
    paragraphs: [
      "ინსტრუქტორი პასუხისმგებელია საგადასახადო ვალდებულებების შესრულებაზე და საკუთარი საქმიანობის კანონიერად წარმოებაზე.",
      "ხელშეკრულების ან პლატფორმის წესების დარღვევისას Drive უფლებამოსილია შეზღუდოს ან შეწყვიტოს ინსტრუქტორის წვდომა."
    ]
  }
];

const PRIVACY_SECTIONS = [
  {
    title: "4. კონფიდენციალურობა",
    paragraphs: [
      "Drive ამუშავებს მხოლოდ იმ პერსონალურ მონაცემებს, რომლებიც აუცილებელია რეგისტრაციის, იდენტიფიკაციის, კომუნიკაციისა და სერვისის მიწოდებისთვის.",
      "მონაცემები მუშავდება მოქმედი კანონმდებლობის შესაბამისად და არ გადაეცემა მესამე პირებს სამართლებრივი საფუძვლის გარეშე."
    ]
  },
  {
    title: "5. მონაცემთა უსაფრთხოება",
    paragraphs: [
      "პლატფორმა იყენებს ტექნიკურ და ორგანიზაციულ ზომებს მონაცემების დაცვისთვის.",
      "ინსტრუქტორი ვალდებულია არ გააზიაროს საკუთარი ანგარიშის წვდომის მონაცემები და დაუყოვნებლივ აცნობოს Drive-ს საეჭვო აქტივობის შესახებ."
    ]
  },
  {
    title: "6. ცვლილებები პოლიტიკაში",
    paragraphs: [
      "Drive იტოვებს უფლებას განაახლოს ეს პირობები. განახლებული ვერსია გამოქვეყნდება აპლიკაციაში და ძალაში შევა გამოქვეყნებისთანავე."
    ]
  }
];

export default function TeacherTermsPage() {
  return (
    <main className="teacher-dashboard-page teacher-terms-page">
      <TeacherDashboardHeader activePage="terms" />

      <section className="teacher-terms-content" aria-label="Teacher policy and privacy">
        <article className="teacher-terms-hero">
          <h1>პოლიტიკა და კონფიდენციალურობა</h1>
          <p>
            დოკუმენტი განსაზღვრავს ინსტრუქტორისთვის სერვისის გამოყენების პირობებს,
            პერსონალური მონაცემების დამუშავების პრინციპებს და პლატფორმასთან თანამშრომლობის წესებს.
          </p>
        </article>

        {POLICY_SECTIONS.map((section) => (
          <article key={section.title} className="teacher-terms-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        ))}

        {PRIVACY_SECTIONS.map((section) => (
          <article key={section.title} className="teacher-terms-section">
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </article>
        ))}

        <article className="teacher-terms-section">
          <h2>7. საკონტაქტო ინფორმაცია</h2>
          <div className="teacher-terms-contact">
            <p>Drive Net LLC</p>
            <p>ელ.ფოსტა: drivenet@drivenet.space</p>
            <p>ტელეფონი: +995 591 997 100</p>
          </div>
        </article>
      </section>
    </main>
  );
}
