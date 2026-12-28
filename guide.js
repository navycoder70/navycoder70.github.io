(() => {
  const input=document.querySelector("#pg-input");
  const out=document.querySelector(".pg-demo output");
  const tr=document.documentElement.lang==="tr";
  function calculate(){
    const parts=input.value.split(",").map(x=>x.trim());
    if(parts.some(x=>!/^[-+]?\d{1,9}$/.test(x))){
      out.textContent=tr?"Virgülle ayrılmış, en fazla 9 basamaklı tam sayılar yaz.":"Enter comma-separated integers with up to 9 digits.";
      return;
    }
    const even=parts.map(Number).filter(n=>n%2===0);
    out.textContent=even.length?even.map(n=>n<0?"("+n+")":n).join(" + ")+" = "+even.reduce((a,b)=>a+b,0):
      (tr?"Çift sayı yok. Toplam 0.":"No even numbers. Sum is 0.");
  }
  input.addEventListener("input",calculate);
  calculate();
})();
