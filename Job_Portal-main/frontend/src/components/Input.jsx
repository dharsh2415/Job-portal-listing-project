export default function Input({ label, type, name, value, onChange, placeholder }) {
  return (
    <div className="my-3">
      <label className="block mb-1 font-medium text-gray-700" htmlFor={name}>{label}</label>
      <input
        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
      />
    </div>
  );
}
