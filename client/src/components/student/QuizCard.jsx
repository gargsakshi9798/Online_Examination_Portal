function QuizCard() {
  return (
    <div className="bg-white shadow-xl rounded-xl p-6 max-w-3xl mx-auto">
      <h2 className="text-xl font-bold mb-4">
        Question 1 of 10
      </h2>

      <p className="text-lg mb-6">
        Which language is used for styling web pages?
      </p>

      <div className="space-y-3">
        <button className="w-full text-left border p-3 rounded-lg hover:bg-gray-100">
          HTML
        </button>

        <button className="w-full text-left border p-3 rounded-lg hover:bg-gray-100">
          CSS
        </button>

        <button className="w-full text-left border p-3 rounded-lg hover:bg-gray-100">
          Python
        </button>

        <button className="w-full text-left border p-3 rounded-lg hover:bg-gray-100">
          Java
        </button>
      </div>
    </div>
  );
}

export default QuizCard;

