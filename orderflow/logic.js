export function ledger() {
  let stock = 12;
  const keys = new Map();
  return ({ key, qty }) => {
    if (
      !key?.trim() ||
      key.length > 64 ||
      !Number.isSafeInteger(qty) ||
      qty < 1
    )
      return { code: 400, stock };
    if (keys.has(key))
      return { code: keys.get(key) === qty ? 200 : 409, stock };
    if (qty > stock) return { code: 422, stock };
    keys.set(key, qty);
    stock -= qty;
    return { code: 201, stock };
  };
}
