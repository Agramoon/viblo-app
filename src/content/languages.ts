/**
 * Dubbing languages. The phone's own text-to-speech reads them, so "Hear" works offline.
 * Lines are hand-written translations of the sample transcript in lib/generate.
 */
export type Language = { id: string; name: string; speech: string; sample: string; transcript: string[] };

export const languages: Language[] = [
  {
    id: 'english',
    name: 'English',
    speech: 'en-US',
    sample: 'This is how your video will sound.',
    transcript: [
      'Okay, so here’s what I wanted to show you today.',
      'This took me way too long to figure out.',
      'The trick is to start simple.',
      'Do one thing, and do it well.',
      'Once that works, build on it.',
      'Let me know what you think in the comments.',
    ],
  },
  {
    id: 'spanish',
    name: 'Spanish',
    speech: 'es-ES',
    sample: 'Así sonará tu vídeo.',
    transcript: [
      'Bueno, esto es lo que quería enseñaros hoy.',
      'Me costó demasiado tiempo descubrirlo.',
      'El truco es empezar con algo sencillo.',
      'Haz una cosa y hazla bien.',
      'Cuando funcione, construye sobre eso.',
      'Contadme qué os parece en los comentarios.',
    ],
  },
  {
    id: 'french',
    name: 'French',
    speech: 'fr-FR',
    sample: 'Voici comment ta vidéo va sonner.',
    transcript: [
      'Bon, voici ce que je voulais vous montrer aujourd’hui.',
      'J’ai mis beaucoup trop de temps à comprendre ça.',
      'L’astuce, c’est de commencer simple.',
      'Faites une seule chose, et faites-la bien.',
      'Une fois que ça marche, construisez dessus.',
      'Dites-moi ce que vous en pensez en commentaire.',
    ],
  },
  {
    id: 'german',
    name: 'German',
    speech: 'de-DE',
    sample: 'So wird dein Video klingen.',
    transcript: [
      'Okay, das wollte ich euch heute zeigen.',
      'Ich habe viel zu lange gebraucht, um das herauszufinden.',
      'Der Trick ist, einfach anzufangen.',
      'Mach eine Sache, und mach sie gut.',
      'Wenn das klappt, bau darauf auf.',
      'Schreibt mir in die Kommentare, was ihr denkt.',
    ],
  },
  {
    id: 'portuguese',
    name: 'Portuguese',
    speech: 'pt-BR',
    sample: 'É assim que o seu vídeo vai soar.',
    transcript: [
      'Então, aqui está o que eu queria mostrar hoje.',
      'Demorei tempo demais para descobrir isso.',
      'O segredo é começar simples.',
      'Faça uma coisa e faça bem.',
      'Quando funcionar, construa em cima disso.',
      'Me conta nos comentários o que você achou.',
    ],
  },
  {
    id: 'italian',
    name: 'Italian',
    speech: 'it-IT',
    sample: 'Ecco come suonerà il tuo video.',
    transcript: [
      'Allora, ecco cosa volevo mostrarvi oggi.',
      'Ci ho messo davvero troppo a capirlo.',
      'Il trucco è iniziare in modo semplice.',
      'Fai una cosa sola, e falla bene.',
      'Quando funziona, costruisci su quello.',
      'Scrivetemi nei commenti cosa ne pensate.',
    ],
  },
];

export const getLanguage = (id?: string | null) => languages.find((l) => l.id === id) ?? languages[0];
