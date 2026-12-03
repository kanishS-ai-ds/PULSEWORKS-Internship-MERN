function App() {

  const age = 18;
  const name = "KARNIKA";

  // Store data in localStorage
  localStorage.setItem("username", name);
  localStorage.setItem("userage", age);

  // Get data from localStorage
  const getName = localStorage.getItem("username");
  const getAge = localStorage.getItem("userage");

  return (
    <div>
      <h1>Local Storage Example</h1>

      <h2>Name: {getName}</h2>
      <h2>Age: {getAge}</h2>
    </div>
  );
}

export default App;