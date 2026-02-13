"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const ASSETS = {
  arrow: "https://www.figma.com/api/mcp/asset/7848efef-f15e-4c36-acc0-2c1e71af5e13"
};

const SOFT_BYPASS_ENABLED = process.env.NEXT_PUBLIC_SOFT_BYPASS !== "false";

const INTRO = [
  "ხელშეკრულება მომსახურების გაწევის შესახებ",
  "ერთის მხრივ შპს „დრაივნეთი“ (შემდგომში „დრაივი“) წარმოდგენილი მისი დირექტორის დაჩი ლიპარტელიანის სახით",
  "და მეორეს მხრივ საქართველოს მოქალაქე --------------------------- პ/ნ --------------------------- (შემდგომში „ინსტრუქტორი“),",
  "ვმოქმედებთ რა საქართველოში მოქმედი კანონმდებლობის საფუძველზე, ვთანხმდებით შემდეგზე:"
];

const SECTIONS = [
  {
    title: "1. ხელშეკრულების საგანი",
    lines: [
      "1.1. ხელშეკრულების საგანია ავტომობილის მართვის სრულყოფილად შესწავლის მიზნით მესამე პირებისათვის მომსახურების გაწევა.",
      "1.2. მხარეები ვალდებული არიან დაიცვან წინამდებარე ხელშეკრულებით გათვალისწინებული პირობები."
    ]
  },
  {
    title: "2. მხარეთა ვალდებულებები",
    lines: [
      "2.1. „დრაივი“ ვალდებულია მისი კუთვნილი აპლიკაციის მეშვეობით უზრუნველყოს „ინსტრუქტორისთვის“ ავტომობილის მართვის შესწავლის მსურველების დაკავშირება.",
      "2.2. „ინსტრუქტორი“ ვალდებულია აპლიკაციით განსაზღვრული წესების და გრაფიკის შესაბამისად სრულყოფილი მომსახურება გაუწიოს მესამე პირებს.",
      "2.3. „ინსტრუქტორი“ უფლებამოსილია მიიღოს ანაზღაურება მესამე პირებისგან უშუალოდ. ამასთან, სწავლების 45 წუთიანი გაკვეთილის ღირებულება არ უნდა აღემატებოდეს 50 ლარს.",
      "2.4. სასწავლო პროცესში მიღებული შემოსავლისგან „ინსტრუქტორი“ ყოველგვარ გადასახადებს იხდის თავად. „დრაივი“ მხოლოდ აკავშირებს ორ მხარეს ერთმანეთთან."
    ]
  },
  {
    title: "3. სპეციალური პირობები",
    lines: [
      "3.1. „ინსტრუქტორი“ ვალდებულია კეთილსინდისიერად შეასრულოს დაკისრებული ვალდებულებები, დროულად გამოცხადდეს აპლიკაციაში მითითებული გრაფიკის შესაბამისად და იყოს თავაზიანი, ყურადღებიანი.",
      "3.2. „ინსტრუქტორი“ არ უნდა შევიდეს გარიგებაში მესამე პირებთან აპლიკაციის მომსახურების გარეშე სწავლების ინდივიდუალურად განხორციელების მიზნით.",
      "3.3. საპატიო მიზეზის გარეშე არ გააცდინოს და არ დააგვიანოს მომსახურების გაწევა; შესაბამისად, მუდმივი კომუნიკაცია იქონიოს „დრაივის“ უფლებამოსილ წარმომადგენელთან.",
      "3.4. შვებულებაში გასვლის შემთხვევაში „ინსტრუქტორი“ ვალდებულია წინასწარ, 2 კვირით ადრე, შეატყობინოს „დრაივს“ და შეუთანხმოს გრაფიკი.",
      "3.5. საგადასახადო და სამეწარმეო მიზნებიდან გამომდინარე „ინსტრუქტორი“ ვალდებულია დარეგისტრირდეს მისთვის მისაღებ იურიდიულ/ფიზიკურ გადასახადის გადამხდელ პირად.",
      "3.6. წინამდებარე ხელშეკრულების დარღვევისას „ინსტრუქტორს“ ეკისრება ჯარიმა „დრაივის“ სასარგებლოდ 1000 ლარის ოდენობით."
    ]
  }
];

export default function TeacherContractPage() {
  const [accepted, setAccepted] = useState(false);
  const router = useRouter();

  return (
    <main className="contract-page">
      <section className="contract-panel">
        <h1 className="contract-title">
          <span>ხელშეკრულება</span>
          <span>მომსახურების გაწევის შესახებ</span>
        </h1>

        <div className="contract-text" role="document">
          {INTRO.map((line) => (
            <p key={line}>{line}</p>
          ))}

          {SECTIONS.map((section) => (
            <div key={section.title} className="contract-section">
              <h2>{section.title}</h2>
              {section.lines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          ))}
        </div>

        <label className="contract-accept">
          <input
            type="checkbox"
            checked={accepted}
            onChange={(event) => setAccepted(event.target.checked)}
          />
          <span className="contract-check" aria-hidden="true" />
          <span>ვადასტურებ, რომ გავეცანი ხელშეკრულების პირობებს და ვეთანხმები მათ.</span>
        </label>

        <div className="contract-actions">
          <Link className="contract-button contract-button-reject" href="/register/teacher">
            უარყოფა
          </Link>

          <button
            className={`contract-button contract-button-confirm ${accepted ? "" : "is-disabled"}`}
            type="button"
            disabled={!accepted}
            onClick={() => router.push("/verification?role=teacher")}
          >
            <span>დადასტურება</span>
            <img className="button-icon" src={ASSETS.arrow} alt="" aria-hidden="true" />
          </button>
        </div>

        {SOFT_BYPASS_ENABLED ? (
          <button
            className="flow-bypass"
            type="button"
            onClick={() => router.push("/verification?role=teacher")}
          >
            გამოტოვება (დევ რეჟიმი)
          </button>
        ) : null}
      </section>
    </main>
  );
}
