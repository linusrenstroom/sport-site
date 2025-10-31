import ContactInfoList from "../components/lists/ContactInfoList";
import LinusPicture from "../../../assets/contactPictures/Linus.jpg";
import MartinPicture from "../../../assets/contactPictures/Martin.jpg";
import HampusPicture from "../../../assets/contactPictures/Hampus.jpg";
import JesperPicture from "../../../assets/contactPictures/Jesper.jpg";
import ContactMenu from "../components/menus/ContactMenu";


export default function ContactPage() {
    const contacts = [
        {
            imageUrl: LinusPicture,
            name: "Linus Renström",
            email: "linus.renstrom@icloud.com",
        },
        {
            imageUrl: MartinPicture,
            name: "Martin Linder",
            email: "martinhlinder@gmail.com",
        },
        {
            imageUrl: HampusPicture,
            name: "Hampus Frid",
            email: "hampusfrid17@outlook.com",
        },
        {
            imageUrl: JesperPicture,
            name: "Jesper Hillström",
            email: "jesper.hillstrom@gmail.com",
        }
    ];

    return (
        <div className="max-w-4xl mx-auto mt-12 px-6">

            <ContactMenu />

            <ContactInfoList contacts={contacts} />
        </div>
    );
}
