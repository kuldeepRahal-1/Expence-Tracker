import "./App.css";
import React, { useState, useEffect, useMemo } from "react";
import { v4 as uuidv4 } from "uuid";
import ExpenseBarChart from "./components/BarChart";
function App() {
  const [history, setHistory] = useState(
    () => JSON.parse(localStorage.getItem("history")) || [],
  );
  const [formData, setFormData] = useState({ description: "", amount: "" });

  const [selectedCategory, setselectedCategory] = useState(null);

  const [category, setCategory] = useState(null);

  const categorys = ["Food", "Vecation", "Home", "Others"];
  //handle form
  const handleForm = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  //handleCategory
  const handleCategory = (e) => {
    setselectedCategory(e.target.value);
  };
  //handleSubmit
  const handleSubmit = () => {
    if (!formData.amount || !formData.description || selectedCategory === null)
      return;
    let obj = {
      ...formData,
      id: uuidv4(),
      category: selectedCategory,
      date: new Date(),
    };
    setHistory(prev => [...prev, obj]);
    setFormData({ description: "", amount: "" });
    setselectedCategory(null);
  };
  //calculation of income expences and balance
  const { income, expenses, balance } = useMemo(() => {
  const totals = history.reduce(
    (acc, item) => {
      const amt = Number(item.amount);
      if (amt > 0) acc.income += amt;
      else acc.expenses += Math.abs(amt);
      return acc;
    },
    { income: 0, expenses: 0 }
  );

  return {
    income: totals.income,
    expenses: totals.expenses,
    balance: totals.income - totals.expenses,
  };
}, [history]);

  //filter by category func for chart
  const categoryTotals = useMemo(() => {

  const filtered = category
    ? history.filter(h => h.category === category)
    : history;

  const totals = filtered.reduce((acc, item) => {
    const key = item.category;
    const amt = Math.abs(Number(item.amount));

    acc[key] = (acc[key] || 0) + amt;
    return acc;
  }, {});
  //converting into array
  return Object.entries(totals).map(([category, total]) => ({
    category,
    total,
  }));

}, [history, category]);
//handleRemove
const handleRemove=(id)=>{
    setHistory((prev)=>prev.filter((h)=>h.id!==id))
}
//add to local storage
useEffect(() => {
  localStorage.setItem("history", JSON.stringify(history));
}, [history]);

  return (
    <div className="container">
      <h1 className="app-title">Expense Tracker</h1>
      {/* history show */}
      <div className="wrap">
        <div className="transections">
          <ul>
            {history.map((h) => (
              <li key={h.id}>
                <p>{h?.description}</p>
                <p>{h?.amount}</p>
                <p>{h?.category}</p>
                <button onClick={()=>handleRemove(h.id)} className="R-btn">Remove</button>
              </li>
            ))}
          </ul>
        </div>
        <div className="aside">
          <h1>Income-{income}</h1>
          <h1>Expences-{expenses}</h1>
          <h1>Balance-{balance}</h1>
        </div>
      </div>
      <div className="graphs">
        <select onChange={(e)=>setCategory(e.target.value)} value={category} className="select-filter">
          <option value="">All Categorys</option>
          {categorys.map((c)=>(
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <div className="showCharts">
          {/* here we add charts */}
         <ExpenseBarChart data={categoryTotals} />
        </div>
      </div>
      {/* form */}
      <div className="form">
        <label>Description</label>
        <input
          type="text"
          name="description"
          value={formData.description}
          onChange={handleForm}
          placeholder="Enter Description"
        />
        <label>Amount</label>
        <input
          type="number"
          name="amount"
          value={formData.amount}
          onChange={handleForm}
          placeholder="Enter Amount"
        />
        <label>Category</label>
        <select value={selectedCategory} onChange={handleCategory}>
          <option value="">Please select </option>
          {categorys.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button onClick={handleSubmit}>Add</button>
      </div>
    </div>
  );
}

export default App;
