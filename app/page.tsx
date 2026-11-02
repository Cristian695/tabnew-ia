const names = ["CRISTIAN", "GRILO", "GRILOKILLER", "BATMAN"];

export default function Home() {
  return (
    <ul>
      {names.map((name) => (
        <li key={name}>{name}</li>
      ))}
    </ul>
  );
}
