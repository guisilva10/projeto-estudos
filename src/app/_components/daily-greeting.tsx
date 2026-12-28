import { connection } from "next/server";

const TIME_ZONE = "America/Sao_Paulo";
const DAY_IN_MS = 86_400_000;

const DAILY_QUOTES = [
  "Comece pequeno, mas comece hoje.",
  "Uma tarefa de cada vez também é progresso.",
  "Feito hoje vale mais que perfeito um dia.",
  "O difícil de hoje é o fácil do mês que vem.",
  "Constância ganha de pressa.",
  "Errar faz parte de quem está construindo.",
  "Termine o que importa, o resto pode esperar.",
];

function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) return "Bom dia";
  if (hour >= 12 && hour < 18) return "Boa tarde";
  return "Boa noite";
}

function getDailyQuote(isoDate: string) {
  const dayNumber = Date.parse(isoDate) / DAY_IN_MS;
  return DAILY_QUOTES[dayNumber % DAILY_QUOTES.length];
}

export async function DailyGreeting() {
  await connection();

  const now = new Date();
  const hour = Number(
    now.toLocaleString("en-US", {
      timeZone: TIME_ZONE,
      hour: "numeric",
      hourCycle: "h23",
    }),
  );
  const isoDate = now.toLocaleDateString("en-CA", { timeZone: TIME_ZONE });
  const today = now.toLocaleDateString("pt-BR", {
    timeZone: TIME_ZONE,
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <header className="flex min-h-36 flex-col gap-3">
      <time
        dateTime={isoDate}
        className="text-sm text-muted-foreground first-letter:uppercase"
      >
        {today}
      </time>
      <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
        {getGreeting(hour)}
      </h1>
      <p className="text-lg text-pretty text-muted-foreground">
        {getDailyQuote(isoDate)}
      </p>
    </header>
  );
}
