"use client";
import { useState } from "react";

function Counter({ user }) {
  const [count, setCount] = useState(0);
  console.log("user", user);
  return (
    <button onClick={() => setCount((count) => count + 1)}>{count}</button>
  );
}

export default Counter;
