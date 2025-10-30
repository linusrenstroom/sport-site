type Contact = {
  imageUrl?: string;
  name?: string;
  email?: string;
};

type ContactInfoListProps = {
  contacts: Contact[];
};

export default function ContactInfoList({ contacts }: ContactInfoListProps) {
  if (!contacts || contacts.length === 0) {
    return (
      <p className="text-gray-500 text-center py-6">
        Inga kontaktpersoner tillgängliga.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {contacts.map((person, index) => (
        <div
          key={index}
          className="flex items-center gap-6 p-6 border border-gray-200 rounded-2xl bg-white shadow-sm hover:shadow-md transition dark:bg-gray-800 dark:border-gray-700"
        >
          {/* Profilbild */}
          <div className="flex-shrink-0">
            {person.imageUrl ? (
              <img
                src={person.imageUrl}
                alt={person.name ?? "Kontaktperson"}
                className="w-24 h-24 rounded-full object-cover border-2 border-gray-300 dark:border-gray-600"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-gray-500 text-3xl font-bold">
                ?
              </div>
            )}
          </div>

          {/* Kontaktinfo */}
          <div>
            <h4 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
              {person.name ?? "Namn saknas"}
            </h4>
            <p className="text-lg text-gray-600 dark:text-gray-400 mt-1">
              {person.email ? (
                <a
                  href={`mailto:${person.email}`}
                  className="hover:text-sky-500 transition"
                >
                  {person.email}
                </a>
              ) : (
                "E-post saknas"
              )}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
