import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const RULES = [
  {
    title: "Armbågsregeln",
    body: "Armbågen på kastarmen får inte passera bordets framkant vid utsläpp. Tydliga överträdelser innebär att koppen räknas bort automatiskt; tveksamma fall görs om.",
  },
  {
    title: "Svarsrätt",
    body: "Om ett lag blir utslaget (alla koppar nedsänkta) innan båda spelarna har kastat sina sista bollar får de svarsrätt: varje kvarvarande spelare får kasta en gång. Sänker de båda blir det sudden death med omgrupperade koppar.",
  },
  {
    title: "Het hand / I lågan",
    body: "Sänker du två koppar i rad är du 'het' — ropa ut det, och bordet ska vara tyst. Sänker du en tredje i rad är du 'i lågan': du får bollen direkt tillbaka för ett nytt kast, utan omgruppering, tills du missar.",
  },
  {
    title: "Ö-regeln",
    body: "När en enskild kopp står isolerad från resten av uppställningen får endera laget ropa 'ö'. Det försvarande laget måste då gruppera om de kvarvarande kopparna till en tät formation innan nästa kast.",
  },
  {
    title: "Studskast",
    body: "Ett studsande kast som landar i en kopp räknas dubbelt — det försvarande laget måste ta bort två koppar istället för en. Försvarare får slå bort eller blockera ett studsande kast i luften (aldrig ett direktkast utan studs).",
  },
  {
    title: "Omgruppering",
    body: "Varje lag får begära upp till två omgrupperingar per match, vid 6, 4, 3, 2 eller 1 kvarvarande koppar, i valfri tillåten formation.",
  },
  {
    title: "Bollar i spel",
    body: "Båda bollarna får kastas samtidigt av lagets två spelare. Landar båda bollarna i samma kopp tas endast den koppen bort.",
  },
];

export default function RulesPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <h1 className="mb-2 text-3xl font-bold tracking-tight">Husregler</h1>
      <p className="mb-8 text-muted-foreground">
        Officiella regler för den årliga turneringen. Domarna (administratörerna) har sista ordet vid bordet.
      </p>
      <Accordion type="single" collapsible className="w-full">
        {RULES.map((rule) => (
          <AccordionItem key={rule.title} value={rule.title}>
            <AccordionTrigger className="text-left">
              {rule.title}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {rule.body}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
