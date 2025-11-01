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

      {/* === Contacts Grid === */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
        {contacts.map((contact, i) => (
          <div
            key={i}
            className="
              flex items-center gap-4
              p-5 rounded-2xl
              bg-white/70 dark:bg-[#0E1320]/80 backdrop-blur-lg
              border border-gray-200 dark:border-[#1E2533]
              shadow-[0_4px_20px_rgba(0,0,0,0.05)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.6)]
              hover:scale-[1.02] hover:shadow-lg
              transition-all duration-300
            "
          >
            <img
              src={contact.imageUrl}
              alt={contact.name}
              className="
                w-16 h-16 sm:w-20 sm:h-20 object-cover rounded-full
                ring-2 ring-indigo-400 dark:ring-sky-500 shadow-md
              "
            />
            <div className="flex flex-col">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {contact.name}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                {contact.role}
              </p>
              <a
                href={`mailto:${contact.email}`}
                className="
                  text-sm text-indigo-600 dark:text-sky-400
                  hover:underline hover:text-indigo-700 dark:hover:text-sky-300
                  font-medium
                "
              >
                {contact.email}
              </a>
            </div>
          </div>
        ))}
      </section>

      {/* === Footer === */}
      <div className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400">
        <p>© {new Date().getFullYear()} GigaSport — All rights reserved.</p>
      </div>
    </div>
  );
}
