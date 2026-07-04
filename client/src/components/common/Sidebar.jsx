function Sidebar() {
  return (
    <div className="w-64 h-screen bg-gray-900 text-white p-5">
      <h2 className="text-2xl font-bold mb-8">Menu</h2>

      <ul className="space-y-4">
        <li className="hover:bg-gray-700 p-3 rounded-lg cursor-pointer">
          Home
        </li>

        <li className="hover:bg-gray-700 p-3 rounded-lg cursor-pointer">
          Profile
        </li>

        <li className="hover:bg-gray-700 p-3 rounded-lg cursor-pointer">
          Start Exam
        </li>

        <li className="hover:bg-gray-700 p-3 rounded-lg cursor-pointer">
          Results
        </li>

        <li className="hover:bg-red-600 p-3 rounded-lg cursor-pointer">
          Logout
        </li>
      </ul>
    </div>
  );
}

export default Sidebar;
