import ContactInfoList from "../components/lists/ContactInfoList";
import LinusPicture from "../../../assets/contactPictures/Linus.jpg";
import MartinPicture from "../../../assets/contactPictures/Martin.jpg";
import HampusPicture from "../../../assets/contactPictures/Hampus.jpg";
import JesperPicture from "../../../assets/contactPictures/Jesper.jpg";
import ContactMenu from "../components/menus/ContactMenu";
import { useNavigate } from "react-router-dom";

export default function ContactPage() {
  const navigate = useNavigate();

  const contacts = [
    {
      imageUrl: LinusPicture,
      name: "Linus Renström",
      role: "Frontend Lead & UI Designer",
      email: "linus.renstrom@icloud.com",
    },
    {
      imageUrl: MartinPicture,
      name: "Martin Linder",
      role: "Backend Developer & API Integration",
      email: "martinhlinder@gmail.com",
    },
    {
      imageUrl: HampusPicture,
      name: "Hampus Frid",
      role: "Project Manager & Fullstack Dev",
      email: "hampusfrid17@outlook.com",
    },
    {
      imageUrl: JesperPicture,
      name: "Jesper Hillström",
      role: "Data Engineer & Performance Analyst",
      email: "jesper.hillstrom@gmail.com",
    },
  ];

  return (
    <div
      className="
        max-w-5xl mx-auto mt-16 px-6
        text-gray-900 dark:text-gray-100
      "
    >
      {/* === Top Back Button === */}
      <div className="flex justify-start mb-8">
        <button
          onClick={() => navigate("/")}
          className="
            inline-flex items-center gap-2 px-4 py-2
            rounded-xl text-sm font-semibold text-white
            bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500
            shadow-md hover:shadow-lg hover:scale-[1.03]
            transition-all duration-300
            active:scale-[0.97]
          "
        >
          ← Tillbaka
        </button>
      </div>

      {/* === Hero Section === */}
      <section
        className="
          text-center mb-10 p-6 sm:p-10
          bg-gradient-to-r from-indigo-500 via-sky-500 to-emerald-500
          dark:from-indigo-600 dark:via-sky-700 dark:to-emerald-700
          rounded-2xl shadow-lg text-white
        "
      >
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
          Kontakta GigaSport-teamet
        </h1>
        <p className="text-sm sm:text-base opacity-90 max-w-2xl mx-auto">
          Vi är ett dedikerat team av utvecklare och sportentusiaster som
          bygger framtidens sportupplevelse. Har du frågor, feedback eller
          idéer? Hör av dig till oss!
        </p>
      </section>

      {/* === Contact Menu Section === */}
      <div className="mb-10">
        <ContactMenu />
      </div>

      <ContactInfoList
      contacts={contacts}
      />
    </div>
  );
}
