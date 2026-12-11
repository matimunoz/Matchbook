/* Las preguntas del día. Cada una tiene:
   - tipo: 'proyectos', 'temas' o 'consultoria' (solo cambia la etiqueta).
   - en: la pregunta, en inglés.
   - pista: ideas en español para no quedarse en blanco.
   El id no se cambia nunca: con él se sabe cuáles ya respondiste.
   Para agregar una, copia una línea y usa el siguiente número. */

window.PREGUNTAS = [
  // ── Tus proyectos ──
  { id: 1,  tipo: 'proyectos', en: 'Someone at a conference asks you: "So, what is Matchbook?" Answer in under a minute.',
    pista: 'Qué es, para quién, por qué existe. Termina con algo que invite a seguir conversando.' },
  { id: 2,  tipo: 'proyectos', en: 'Matchbook started as a marketplace for used books and became a reading community. Explain why you pivoted.',
    pista: 'Qué descubrieron: la gente no buscaba el libro, buscaba con quién conversarlo.' },
  { id: 3,  tipo: 'proyectos', en: 'What has been the hardest part of running Matchbook, and what did you learn from it?',
    pista: 'Un problema concreto, qué hiciste, qué harías distinto.' },
  { id: 4,  tipo: 'proyectos', en: 'Describe the role of a Global Shapers curator and what you achieved during your term.',
    pista: 'Elegido por votación, +20 jóvenes, el hub como corporación, 4 proyectos.' },
  { id: 5,  tipo: 'proyectos', en: 'Tell me about one Global Shapers Valparaíso project you are proud of.',
    pista: 'Academia por el Océano, Café Local, Ruta B o Diálogos Ciudadanos. Problema, qué hicieron, resultado.' },
  { id: 6,  tipo: 'proyectos', en: 'What did you take away from the Global Shapers Annual Summit in Geneva?',
    pista: 'Una idea, una persona o una conversación que te cambió algo.' },
  { id: 7,  tipo: 'proyectos', en: 'Explain what the B Corp community in Valparaíso does and what your role is.',
    pista: 'Grupo motor, qué reúne, para qué sirve a las empresas de la región.' },
  { id: 8,  tipo: 'proyectos', en: 'Summarize your master\'s thesis on B Corps for someone who is not an expert.',
    pista: 'La pregunta que te hiciste, lo que encontraste y por qué importa.' },
  { id: 9,  tipo: 'proyectos', en: 'What is 100 Porteños and why did you start it?',
    pista: 'El problema que ves, la idea y lo que esperas lograr.' },
  { id: 10, tipo: 'proyectos', en: 'If you could only keep one of your projects, which one would it be and why?',
    pista: 'Elegir y justificar: practica dar una opinión con argumentos.' },

  // ── Tus temas ──
  { id: 11, tipo: 'temas', en: 'A skeptical CFO asks: "Why should we pay for B Corp certification?" Convince them.',
    pista: 'Beneficios concretos: talento, clientes, financiamiento, gestión. Responde la objeción del costo.' },
  { id: 12, tipo: 'temas', en: 'Is sustainability a cost or an investment for a mid-sized company? Argue your position.',
    pista: 'Toma una postura, da dos razones y reconoce un contraargumento.' },
  { id: 13, tipo: 'temas', en: 'What is greenwashing, and how can a company avoid being accused of it?',
    pista: 'Define, da un ejemplo, propone dos prácticas.' },
  { id: 14, tipo: 'temas', en: 'Explain the idea of the "triple bottom line" to a client who has never heard of it.',
    pista: 'People, planet, profit. Un ejemplo chileno o de una empresa que conozcas.' },
  { id: 15, tipo: 'temas', en: 'What should Valparaíso do to attract more purpose-driven companies?',
    pista: 'Diagnóstico, dos propuestas concretas y quién debería liderarlas.' },
  { id: 16, tipo: 'temas', en: 'Why do you think reading in community matters in a world full of screens?',
    pista: 'Tu experiencia con Matchbook, algo que hayas visto en un club.' },
  { id: 17, tipo: 'temas', en: 'Should young people get involved in politics, or is it better to create change from civil society?',
    pista: 'Opinión matizada: "It depends on…", con ejemplos de Diálogos Ciudadanos.' },
  { id: 18, tipo: 'temas', en: 'What is one ESG regulation or trend that companies in Chile are not ready for?',
    pista: 'Algo que conozcas por tu trabajo o por Sistema B. Qué es y qué deberían hacer.' },
  { id: 19, tipo: 'temas', en: 'Describe a book that changed the way you think about business or society.',
    pista: 'Título, idea central, qué cambió en ti. Practica hablar de libros como lo haces en los clubes.' },
  { id: 20, tipo: 'temas', en: 'What does "impact" really mean? How would you measure the impact of a community project?',
    pista: 'Diferencia entre actividades, resultados e impacto. Un indicador concreto.' },

  // ── Situaciones de consultoría ──
  { id: 21, tipo: 'consultoria', en: 'Present your main recommendation to a client\'s board in three sentences.',
    pista: 'Recomendación, la razón principal, el siguiente paso. Sin rodeos.' },
  { id: 22, tipo: 'consultoria', en: 'A client wants the project delivered in half the time. Push back politely.',
    pista: 'Reconoce su necesidad, explica el riesgo, ofrece una alternativa (alcance o fases).' },
  { id: 23, tipo: 'consultoria', en: 'Write the follow-up email after a kickoff meeting with a new client.',
    pista: 'Agradecer, resumir acuerdos, próximos pasos con responsables y fechas.' },
  { id: 24, tipo: 'consultoria', en: 'A client disagrees with your findings in the middle of a presentation. What do you say?',
    pista: 'No defenderte: preguntar qué ven distinto, volver a los datos, proponer revisarlo juntos.' },
  { id: 25, tipo: 'consultoria', en: 'Introduce yourself at the start of a project with an international client.',
    pista: 'Quién eres, tu rol en el proyecto, qué experiencia traes, qué esperas de la colaboración.' },
  { id: 26, tipo: 'consultoria', en: 'Explain to a client that the project is delayed and what you will do about it.',
    pista: 'Hecho, causa breve, impacto, plan y nueva fecha. Asume la responsabilidad.' },
  { id: 27, tipo: 'consultoria', en: 'A client asks for something that is out of scope. How do you respond?',
    pista: 'Valorar la idea, aclarar el alcance acordado, ofrecer cotizarlo o dejarlo para una fase 2.' },
  { id: 28, tipo: 'consultoria', en: 'Summarize the last meeting you had at work as if you were writing to your manager.',
    pista: 'Contexto, decisiones, riesgos, próximos pasos. Viñetas cortas.' },
  { id: 29, tipo: 'consultoria', en: 'You are interviewing for a consulting role in English. Answer: "Why consulting?"',
    pista: 'Motivación real, una experiencia que lo demuestre, qué aportas.' },
  { id: 30, tipo: 'consultoria', en: 'Describe a time you had to lead a team with different opinions. How did you handle it?',
    pista: 'Usa STAR: situación, tarea, acción, resultado. Global Shapers sirve.' },
];
