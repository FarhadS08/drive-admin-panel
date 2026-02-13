export const TEACHERS = [
  {
    id: "salome-liparteliani",
    name: "სალომე ლიპარტელიანი",
    city: "რუსთავი",
    duration: 45,
    rating: "5.0(100)",
    about: "მოსწავლის ტემპზე მორგებული პრაქტიკული გაკვეთილები.",
    car: "skoda octavia 2022",
    price: 40,
    gears: ["manual", "automatic"],
    classTypes: ["city", "training"]
  },
  {
    id: "giorgi-kavtaradze",
    name: "გიორგი ქავთარაძე",
    city: "თბილისი",
    duration: 45,
    rating: "5.0(87)",
    about: "საგზაო სიტუაციების პრაქტიკული ახსნა ქალაქში.",
    car: "toyota corolla 2021",
    price: 45,
    gears: ["automatic"],
    classTypes: ["city"]
  },
  {
    id: "ana-gabunia",
    name: "ანა გაბუნია",
    city: "რუსთავი",
    duration: 45,
    rating: "4.9(64)",
    about: "საწყისი პრაქტიკა და უსაფრთხო მანევრები მოედანზე.",
    car: "hyundai elantra 2022",
    price: 38,
    gears: ["manual"],
    classTypes: ["training"]
  },
  {
    id: "saba-meladze",
    name: "საბა მელაძე",
    city: "ბათუმი",
    duration: 45,
    rating: "5.0(43)",
    about: "ინტენსიური პრაქტიკა გამოცდის მარშრუტების მიხედვით.",
    car: "honda civic 2020",
    price: 42,
    gears: ["manual", "automatic"],
    classTypes: ["city", "training"]
  },
  {
    id: "keti-japaridze",
    name: "ქეთი ჯაფარიძე",
    city: "რუსთავი",
    duration: 45,
    rating: "5.0(100)",
    about: "კომფორტული სწავლება სტრესის გარეშე და მკაფიო ინსტრუქციებით.",
    car: "kia cerato 2023",
    price: 40,
    gears: ["manual", "automatic"],
    classTypes: ["city", "training"]
  },
  {
    id: "nika-gelashvili",
    name: "ნიკა გელაშვილი",
    city: "რუსთავი",
    duration: 45,
    rating: "4.8(55)",
    about: "გამოცდაზე ორიენტირებული სავარჯიშოები და განმეორებითი ბლოკები.",
    car: "ford focus 2019",
    price: 37,
    gears: ["manual"],
    classTypes: ["city", "training"]
  }
];

export function getTeacherById(id) {
  return TEACHERS.find((teacher) => teacher.id === id) || TEACHERS[0];
}

export function getClassTypeLabel(classType) {
  if (classType === "city") return "ქალაქის";
  if (classType === "training") return "მოედნის";
  return "გაკვეთილის";
}
