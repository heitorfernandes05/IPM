const CITY_NAME_FIXES = {
  riodejaneiro: "Rio de Janeiro",
};

export function formatCityName(value) {
  if (!value) return "City";
  const raw = String(value);
  const key = raw.toLowerCase().replace(/\s+/g, "");
  if (CITY_NAME_FIXES[key]) return CITY_NAME_FIXES[key];
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}
