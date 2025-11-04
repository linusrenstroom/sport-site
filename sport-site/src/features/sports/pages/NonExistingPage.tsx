import { useNavigate } from "react-router-dom";
import NonExistingMenu from "../components/menus/NonExistingMenu";

export default function NonExistingPage() {
    const navigate = useNavigate();
    return (

        <div className="p-6">
            <div className="flex justify-start mb-8">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="
            inline-flex items-center gap-1.5
            rounded-full px-4 py-1.5 text-sm font-medium
            bg-gradient-to-r from-indigo-500 to-sky-500 text-white
            hover:opacity-90 active:scale-[0.97]
            transition-all duration-300 shadow-md
          "
                >
                    ← Tillbaka
                </button>
            </div>

            <NonExistingMenu />
        </div>
    );

}
