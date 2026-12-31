import { Letter } from "@/types/timeecho";
import { getDemoAttachments } from "@/features/capsules/utils/attachmentConstraints";

/**
 * 📜 Initial Seed Dossiers for TimeEcho Standalone Vault
 *
 * Pre-populated time-capsules showcasing the epistolary lifecycle:
 * 1. Unlocked Capsule (scheduled 2 years ago, unbroken seal, ready to read & evaluate)
 * 2. In-Transit Capsule (scheduled 1 year in future with active countdown ticker)
 * 3. Archived Capsule (completed historical letter with reality ledger and emotional deltas)
 * 4. Revealed & Compared Capsule (unsealed letter with reality ledger in English)
 */

export const INITIAL_SEEDS: Letter[] = [
  // --------------------------------------------------------------------------
  // Seed 1: Unlocked Capsule (Ready for wax seal break & reality evaluation)
  // --------------------------------------------------------------------------
  {
    id: "capsule-unlocked-2024",
    docketNumber: "TE-00421",
    title: "Reflexiones sobre una nueva etapa: El cruce del umbral",
    content: `Querido yo del porvenir:

Hoy tomo la pluma en una tarde de otoño silenciosa. Hay un eco extraño en la casa vacía, esa sensación suspendida entre lo que dejamos atrás y lo que todavía no tiene nombre. 

Te escribo porque temo que con el tiempo olvides la razón por la que te atreviste a dar este salto: no fue por la certeza del triunfo, sino por la necesidad urgente de no quedarte dormido en la orilla de lo cómodo.

Si estás leyendo estas líneas con el sello carmesí recién quebrado, dime: ¿pudiste mantener encendida la curiosidad? ¿Fuiste compasivo contigo en los días grises? Espero que al mirar hacia atrás sonrías con la serenidad de quien honró sus promesas silenciosas.

Con afecto incondicional desde el pasado,
Tu antiguo yo.`,
    email: "yo.del.futuro@timeecho.internal",
    scheduledAt: "2024-03-27T10:00:00.000Z",
    deliveredAt: "2024-03-27T10:00:00.000Z",
    openedAt: null,
    queuedAt: "2024-03-27T09:59:00.000Z",
    status: "delivered",
    language: "es",
    timezone: "America/Bogota",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: false,
    createdAt: "2024-03-27T08:30:00.000Z",
    updatedAt: "2024-03-27T10:00:00.000Z",
    stampId: "morning-coffee",
    emotionalSnapshot: {
      id: "snap-101",
      letterId: "capsule-unlocked-2024",
      happinessLevel: 7,
      anxietyLevel: 8,
      motivationLevel: 9,
      createdAt: "2024-03-27T08:30:00.000Z",
      updatedAt: "2024-03-27T08:30:00.000Z",
    },
    predictions: [
      {
        id: "pred-101",
        letterId: "capsule-unlocked-2024",
        category: "city",
        prediction:
          "Estaré viviendo en Kioto o trabajando en remoto para un equipo global.",
        reality: null,
        matched: null,
        outcome: "pending",
        createdAt: "2024-03-27T08:30:00.000Z",
        updatedAt: "2024-03-27T08:30:00.000Z",
      },
      {
        id: "pred-102",
        letterId: "capsule-unlocked-2024",
        category: "career",
        prediction:
          "Liderar mi propio equipo creativo o trabajar en proyectos independientes con propósito.",
        reality: null,
        matched: null,
        outcome: "pending",
        createdAt: "2024-03-27T08:30:00.000Z",
        updatedAt: "2024-03-27T08:30:00.000Z",
      },
      {
        id: "pred-103",
        letterId: "capsule-unlocked-2024",
        category: "achievement",
        prediction:
          "Completar mi primera media maratón y mantener la práctica matinal de escritura.",
        reality: null,
        matched: null,
        outcome: "pending",
        createdAt: "2024-03-27T08:30:00.000Z",
        updatedAt: "2024-03-27T08:30:00.000Z",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Seed 2: In-Transit Capsule (En route with active countdown)
  // --------------------------------------------------------------------------
  {
    id: "capsule-transit-2027",
    docketNumber: "TE-00912",
    title: "Promesas silenciosas bajo la lluvia de primavera",
    content: `A quien habitará este cuerpo y mente dentro de un año:

Te escribo en una tarde de lluvia tranquila, mientras el café aún humea sobre la mesa de madera.

Hay proyectos que aún son bocetos en tinta tenue y decisiones que requieren coraje. Te envío estas palabras para que no olvides que la paciencia es el arte de confiar en el propio paso. 

No abras esta carta hasta que llegue el día convenido. Cuida la salud, respira hondo y abraza a los que tienes cerca.`,
    email: "yo.del.futuro@timeecho.internal",
    scheduledAt: "2027-03-29T12:00:00.000Z",
    deliveredAt: null,
    openedAt: null,
    queuedAt: null,
    status: "pending",
    language: "es",
    timezone: "America/Bogota",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: false,
    createdAt: "2026-03-29T12:00:00.000Z",
    updatedAt: "2026-03-29T12:00:00.000Z",
    stampId: "rainy-afternoon",
    emotionalSnapshot: {
      id: "snap-201",
      letterId: "capsule-transit-2027",
      happinessLevel: 8,
      anxietyLevel: 4,
      motivationLevel: 9,
      createdAt: "2026-03-29T12:00:00.000Z",
      updatedAt: "2026-03-29T12:00:00.000Z",
    },
    predictions: [
      {
        id: "pred-201",
        letterId: "capsule-transit-2027",
        category: "salary",
        prediction:
          "Alcanzar plena estabilidad financiera ahorrando metódicamente cada mes.",
        reality: null,
        matched: null,
        outcome: "pending",
        createdAt: "2026-03-29T12:00:00.000Z",
        updatedAt: "2026-03-29T12:00:00.000Z",
      },
      {
        id: "pred-202",
        letterId: "capsule-transit-2027",
        category: "relationship",
        prediction:
          "Preservar los almuerzos de domingo y viajar juntos a la costa.",
        reality: null,
        matched: null,
        outcome: "pending",
        createdAt: "2026-03-29T12:00:00.000Z",
        updatedAt: "2026-03-29T12:00:00.000Z",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Seed 3: Archived Capsule (Retrospective completed with reality ledger)
  // --------------------------------------------------------------------------
  {
    id: "capsule-archived-2022",
    docketNumber: "TE-00108",
    title: "Dos años después del salto: Recordar por qué empecé",
    content: `Si estás leyendo esto, han pasado dos años desde aquella tarde en la que decidiste cambiar de rumbo. Tenías miedo de dejar la estabilidad, preguntándote si tendrías la valentía de construir algo propio.

Espero que hayas aprendido a preocuparte menos por los plazos y más por estar presente. No olvides que te prometiste cuidar los pequeños rituales: el café sin prisas por las mañanas, adoptar a ese perro cuando tuvieras terraza y dedicarle tiempo a quienes quieres.

Siéntete orgulloso de dónde estás. Trabajamos muy duro para traerte hasta aquí.`,
    email: "yo.del.futuro@timeecho.internal",
    scheduledAt: "2022-09-15T09:00:00.000Z",
    deliveredAt: "2022-09-15T09:00:00.000Z",
    openedAt: "2022-09-16T18:30:00.000Z",
    queuedAt: "2022-09-15T08:59:00.000Z",
    status: "archived",
    language: "es",
    timezone: "America/Bogota",
    revealHappiness: 9,
    revealAnxiety: 3,
    revealMotivation: 8,
    isWaxBroken: true,
    createdAt: "2022-09-15T08:00:00.000Z",
    updatedAt: "2022-09-16T19:00:00.000Z",
    stampId: "personal-journal",
    emotionalSnapshot: {
      id: "snap-301",
      letterId: "capsule-archived-2022",
      happinessLevel: 6,
      anxietyLevel: 7,
      motivationLevel: 7,
      createdAt: "2022-09-15T08:00:00.000Z",
      updatedAt: "2022-09-15T08:00:00.000Z",
    },
    predictions: [
      {
        id: "pred-301",
        letterId: "capsule-archived-2022",
        category: "career",
        prediction:
          "Trabajar como Lead Designer en un estudio o fundar mi propio equipo.",
        reality: "VP de Diseño en un colectivo indie con clientes globales.",
        matched: true,
        outcome: "fulfilled",
        createdAt: "2022-09-15T08:00:00.000Z",
        updatedAt: "2022-09-16T19:00:00.000Z",
      },
      {
        id: "pred-302",
        letterId: "capsule-archived-2022",
        category: "city",
        prediction: "Mudarme a un estudio con balcón soleado para escribir.",
        reality: "Encontré un ático con terraza iluminada y vistas al parque.",
        matched: true,
        outcome: "fulfilled",
        createdAt: "2022-09-15T08:00:00.000Z",
        updatedAt: "2022-09-16T19:00:00.000Z",
      },
      {
        id: "pred-303",
        letterId: "capsule-archived-2022",
        category: "achievement",
        prediction: "Correr el maratón completo de 42K de Chicago.",
        reality: "Completé mi primer medio maratón 21K en Bogotá.",
        matched: false,
        outcome: "diverged",
        createdAt: "2022-09-15T08:00:00.000Z",
        updatedAt: "2022-09-16T19:00:00.000Z",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Seed 4: Revealed & Compared Capsule (Unsealed with reality ledger in English)
  // --------------------------------------------------------------------------
  {
    id: "capsule-revealed-2023",
    docketNumber: "TE-00214",
    title: "Two Years After the Leap: Remembering Why I Started",
    content: `If you are reading this, two years have elapsed since the afternoon you decided to change course. You were terrified of leaving stability, wondering if you had the courage to build something of your own.

I hope you learned to worry less about timelines and more about being present. Don't forget that you promised to cherish the small rituals: unhurried morning coffee, adopting that dog once you had a terrace, and making time for those you love.

Be proud of where you are. We worked hard to bring you here.`,
    email: "future.self@timeecho.internal",
    scheduledAt: "2023-11-10T10:00:00.000Z",
    deliveredAt: "2023-11-10T10:00:00.000Z",
    openedAt: "2023-11-11T16:45:00.000Z",
    queuedAt: "2023-11-10T09:59:00.000Z",
    status: "opened",
    language: "en",
    timezone: "America/New_York",
    revealHappiness: 9,
    revealAnxiety: 3,
    revealMotivation: 8,
    isWaxBroken: true,
    createdAt: "2023-11-10T08:00:00.000Z",
    updatedAt: "2023-11-11T17:00:00.000Z",
    stampId: "something-growing",
    emotionalSnapshot: {
      id: "snap-401",
      letterId: "capsule-revealed-2023",
      happinessLevel: 6,
      anxietyLevel: 7,
      motivationLevel: 7,
      createdAt: "2023-11-10T08:00:00.000Z",
      updatedAt: "2023-11-10T08:00:00.000Z",
    },
    predictions: [
      {
        id: "pred-401",
        letterId: "capsule-revealed-2023",
        category: "career",
        prediction:
          "Work as Lead Designer at a studio or build my own creative team.",
        reality: "VP of Design at an indie collective with global clients.",
        matched: true,
        outcome: "fulfilled",
        createdAt: "2023-11-10T08:00:00.000Z",
        updatedAt: "2023-11-11T17:00:00.000Z",
      },
      {
        id: "pred-402",
        letterId: "capsule-revealed-2023",
        category: "city",
        prediction: "Move into a studio with a sunny balcony to write.",
        reality: "Found a penthouse with a sunlit terrace and park views.",
        matched: true,
        outcome: "fulfilled",
        createdAt: "2023-11-10T08:00:00.000Z",
        updatedAt: "2023-11-11T17:00:00.000Z",
      },
      {
        id: "pred-403",
        letterId: "capsule-revealed-2023",
        category: "achievement",
        prediction: "Run the full 42K Chicago marathon.",
        reality: "Completed my first 21K half marathon in Bogotá.",
        matched: false,
        outcome: "diverged",
        createdAt: "2023-11-10T08:00:00.000Z",
        updatedAt: "2023-11-11T17:00:00.000Z",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Seed 5: Opened Special Date Capsule (Christmas with structured answers)
  // --------------------------------------------------------------------------
  {
    id: "capsule-christmas-2025",
    docketNumber: "TE-00319",
    title: "Christmas",
    content: `Dear future self,

Writing this on Christmas Eve while the house is finally quiet. This year moved fast, and there were moments I wasn't sure we were keeping up, yet sitting here tonight everything feels warm and unhurried.

I hope when you open this next December you still make time for slow mornings, handwritten notes, and the people who make any room feel like home.`,
    email: "future.self@timeecho.internal",
    scheduledAt: "2025-12-24T12:00:00.000Z",
    deliveredAt: "2025-12-24T12:00:00.000Z",
    openedAt: "2025-12-24T18:15:00.000Z",
    queuedAt: "2025-12-24T11:59:00.000Z",
    status: "opened",
    language: "en",
    timezone: "America/New_York",
    revealHappiness: 9,
    revealAnxiety: 2,
    revealMotivation: 8,
    isWaxBroken: true,
    createdAt: "2024-12-24T22:10:00.000Z",
    updatedAt: "2025-12-24T18:20:00.000Z",
    stampId: "personal-journal",
    emotionalSnapshot: {
      id: "snap-501",
      letterId: "capsule-christmas-2025",
      happinessLevel: 8,
      anxietyLevel: 3,
      motivationLevel: 7,
      createdAt: "2024-12-24T22:10:00.000Z",
      updatedAt: "2024-12-24T22:10:00.000Z",
    },
    predictions: [],
    specialDate: {
      slug: "christmas",
      title: "Christmas",
      category: "celebration",
      iconSvg: `<svg viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M28 10L19 23H24L15 34H22L14 43H42L34 34H41L32 23H37L28 10Z" fill="#6FA384" fill-opacity="0.45" stroke="#2E6347" stroke-width="1.5" stroke-linejoin="round"/><path d="M28 43V48M23 48H33" stroke="#7C5333" stroke-width="1.7" stroke-linecap="round"/><path d="M28 5L29.2 7.8L32 9L29.2 10.2L28 13L26.8 10.2L24 9L26.8 7.8L28 5Z" fill="#E6B245" stroke="#B47C1A" stroke-width="1"/><circle cx="24" cy="27" r="1.8" fill="#C84648"/><circle cx="32" cy="31" r="1.8" fill="#E6B245"/><circle cx="25" cy="38" r="1.8" fill="#E6B245"/><circle cx="33" cy="39" r="1.8" fill="#C84648"/></svg>`,
    },
    questionAnswers: [
      {
        id: "pa-501",
        questionSlug: "christmas-table",
        question:
          "Who is around your table—or in your thoughts—this Christmas?",
        questionType: "text",
        answer: { text: "Mom, Dad, Sofia, and Mateo on video call from Madrid." },
        position: 1,
      },
      {
        id: "pa-502",
        questionSlug: "christmas-feeling",
        question: "Which word best describes how this season feels to you?",
        questionType: "radio",
        answer: { value: "grateful", label: "Deeply grateful" },
        position: 2,
      },
      {
        id: "pa-503",
        questionSlug: "christmas-traditions",
        question: "Which small traditions do you hope you never outgrow?",
        questionType: "checkbox",
        answer: {
          values: ["shared-meal", "quiet-morning", "giving-time"],
          labels: [
            "Cooking or sharing a meal",
            "A slow, quiet morning",
            "Being present without hurry",
          ],
        },
        position: 3,
      },
      {
        id: "pa-504",
        questionSlug: "christmas-warmth-scale",
        question:
          "How connected do you feel to the people you love right now?",
        questionType: "scale",
        answer: {
          value: 5,
          min: 1,
          max: 5,
          minLabel: "Distant",
          maxLabel: "Deeply close",
        },
        position: 4,
      },
      {
        id: "pa-505",
        questionSlug: "christmas-memory",
        question:
          "Describe one quiet moment from this season you never want to forget.",
        questionType: "textarea",
        answer: {
          text: "Stepping onto the balcony at midnight with hot chocolate while the street was completely still.",
        },
        position: 5,
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Seed 6: Unlocked Capsule (Predictions only, no emotional snapshot)
  // --------------------------------------------------------------------------
  {
    id: "capsule-unlocked-predictions-only",
    docketNumber: "TE-00508",
    title: "Two promises before the year turns",
    content: `Dear future self,

I skipped the sliders today and only wrote down two concrete milestones I hope we reached. Read this slowly and remember how quiet this Sunday afternoon felt.`,
    email: "future.self@timeecho.internal",
    scheduledAt: "2025-11-10T10:00:00.000Z",
    deliveredAt: "2025-11-10T10:00:00.000Z",
    openedAt: null,
    queuedAt: "2025-11-10T09:59:00.000Z",
    status: "delivered",
    language: "en",
    timezone: "UTC",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: false,
    createdAt: "2024-11-10T15:00:00.000Z",
    updatedAt: "2025-11-10T10:00:00.000Z",
    stampId: "morning-coffee",
    emotionalSnapshot: null,
    predictions: [
      {
        id: "pred-601",
        letterId: "capsule-unlocked-predictions-only",
        category: "city",
        prediction: "Still living near the coast with morning walks by the water.",
        reality: null,
        matched: null,
        outcome: "pending",
        createdAt: "2024-11-10T15:00:00.000Z",
        updatedAt: "2024-11-10T15:00:00.000Z",
      },
      {
        id: "pred-602",
        letterId: "capsule-unlocked-predictions-only",
        category: "achievement",
        prediction: "Published my first small indie project from start to finish.",
        reality: null,
        matched: null,
        outcome: "pending",
        createdAt: "2024-11-10T15:00:00.000Z",
        updatedAt: "2024-11-10T15:00:00.000Z",
      },
    ],
  },

  // --------------------------------------------------------------------------
  // Seed 7: Unlocked Simple Capsule (No predictions, no emotional snapshot)
  // --------------------------------------------------------------------------
  {
    id: "capsule-unlocked-simple",
    docketNumber: "TE-00509",
    title: "A quiet note to open in a year",
    content: `Dear future self,

No predictions and no scales this time—just a reminder to pause, breathe, and appreciate how far you have come since this ordinary Tuesday evening.`,
    email: "future.self@timeecho.internal",
    scheduledAt: "2025-12-01T10:00:00.000Z",
    deliveredAt: "2025-12-01T10:00:00.000Z",
    openedAt: null,
    queuedAt: "2025-12-01T09:59:00.000Z",
    status: "delivered",
    language: "en",
    timezone: "UTC",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: false,
    createdAt: "2024-12-01T19:00:00.000Z",
    updatedAt: "2025-12-01T10:00:00.000Z",
    stampId: "morning-coffee",
    emotionalSnapshot: null,
    predictions: [],
    attachments: getDemoAttachments(),
  },

  // --------------------------------------------------------------------------
  // Seed 8: Sent to Another Recipient — In Transit (Pending, cancellable)
  // --------------------------------------------------------------------------
  {
    id: "capsule-sent-transit-2027",
    docketNumber: "TE-00612",
    title: "Para Sofía en su cumpleaños 30",
    content: `Querida Sofía:

Te escribo esto un año antes de que cumplas treinta, justo después de aquel café largo en el que nos reímos hasta que cerró el lugar.

Quería dejar guardadas estas palabras para que te encuentren de sorpresa el día de tu cumpleaños: gracias por ser casa en los días inciertos y por celebrar cada pequeño avance como si fuera inmenso.

Espero que hoy estés brindando rodeada de quienes te quieren. Nunca pierdas esa risa contagiosa.`,
    email: "yo.del.futuro@timeecho.internal",
    recipientEmail: "sofia.mendez@example.com",
    recipientName: "Sofía Méndez",
    senderName: "Juan",
    isRecipientLetter: true,
    viewerRole: "sender",
    recipientArchivedAt: null,
    sharedAccessToken: "demo-sofia-birthday-2027",
    scheduledAt: "2027-08-14T12:00:00.000Z",
    deliveredAt: null,
    openedAt: null,
    queuedAt: null,
    status: "pending",
    language: "es",
    timezone: "America/Bogota",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: false,
    createdAt: "2026-08-14T18:20:00.000Z",
    updatedAt: "2026-08-14T18:20:00.000Z",
    stampId: "rainy-afternoon",
    emotionalSnapshot: null,
    predictions: [],
  },

  // --------------------------------------------------------------------------
  // Seed 9: Sent to Another Recipient — Delivered (Read-only archival copy)
  // --------------------------------------------------------------------------
  {
    id: "capsule-sent-delivered-2025",
    docketNumber: "TE-00588",
    title: "For Mateo, one year after graduation",
    content: `Hey Mateo,

I sealed this the night you walked across the stage. You looked equal parts exhausted and proud, and I wanted you to have a reminder a full year later of how hard you worked to get there.

Wherever this first year took you—whether the plan held or took three unexpected turns—I hope you pause tonight and take in how much ground you've covered.

Proud of you always,
Juan`,
    email: "future.self@timeecho.internal",
    recipientEmail: "mateo.rivas@example.com",
    recipientName: "Mateo Rivas",
    senderName: "Juan",
    isRecipientLetter: true,
    viewerRole: "sender",
    recipientArchivedAt: null,
    sharedAccessToken: "demo-mateo-grad-2025",
    scheduledAt: "2025-06-18T10:00:00.000Z",
    deliveredAt: "2025-06-18T10:00:00.000Z",
    openedAt: "2025-06-18T14:22:00.000Z",
    queuedAt: "2025-06-18T09:59:00.000Z",
    status: "opened",
    language: "en",
    timezone: "America/New_York",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: true,
    createdAt: "2024-06-18T21:15:00.000Z",
    updatedAt: "2025-06-18T14:22:00.000Z",
    stampId: "something-growing",
    emotionalSnapshot: null,
    predictions: [],
  },

  // --------------------------------------------------------------------------
  // Seed 10: Received from Someone Else — Delivered & Unopened (Wax sealed)
  // --------------------------------------------------------------------------
  {
    id: "capsule-received-unopened-2026",
    docketNumber: "TE-00704",
    title: "A quiet note from our autumn in Lisbon",
    content: `<p>Dear friend, 💌</p>
<p>I wrote this at the corner table of that little bakery near <b>Alfama</b> while the rain tapped on the window 🌧️. You were telling me about the project you were finally going to start, and your eyes lit up in a way I didn't want either of us to forget.</p>
<figure data-attachment-id="att-demo-photo-1" data-layout="full"></figure>
<figure data-attachment-id="att-demo-photo-2" data-layout="inline-left"></figure>
<p>By the time this arrives in your inbox, a whole year will have passed ✨. I hope you kept going on the days it felt slow, and that you still take your coffee unhurried ☕. Remember how we promised to measure the year not just by milestones, but by quiet mornings like this one.</p>
<p>I recorded a quick note right before sealing the envelope—press play when you have a quiet minute:</p>
<figure data-attachment-id="att-demo-audio-1" data-layout="full"></figure>
<p>Call me when you read this—I want to hear everything ❤️.<br />Warmly,<br />Elena</p>`,
    email: "elena.vargas@example.com",
    recipientEmail: "future.self@timeecho.internal",
    recipientName: "Juan",
    senderName: "Elena Vargas",
    isRecipientLetter: true,
    viewerRole: "recipient",
    recipientArchivedAt: null,
    sharedAccessToken: "demo-elena-letter",
    scheduledAt: "2026-10-12T10:00:00.000Z",
    deliveredAt: "2026-10-12T10:00:00.000Z",
    openedAt: null,
    queuedAt: "2026-10-12T09:59:00.000Z",
    status: "delivered",
    language: "en",
    timezone: "Europe/Lisbon",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: false,
    createdAt: "2025-10-12T16:40:00.000Z",
    updatedAt: "2026-10-12T10:00:00.000Z",
    stampId: "morning-coffee",
    emotionalSnapshot: null,
    predictions: [],
    attachments: getDemoAttachments(),
  },

  // --------------------------------------------------------------------------
  // Seed 11: Received from Someone Else — Already Opened
  // --------------------------------------------------------------------------
  {
    id: "capsule-received-opened-2025",
    docketNumber: "TE-00641",
    title: "Gracias por aquel fin de semana en la montaña",
    content: `Hola:

Sellé esta carta el domingo por la noche al volver de la cabaña. A veces la rutina pasa tan rápido que olvidamos agradecer las conversaciones largas alrededor del fuego.

Quería que meses después te llegara este recordatorio inesperado: tu amistad ha sido uno de los regalos más tranquilos y valiosos de este año.

Un abrazo grande desde el pasado,
Marco`,
    email: "marco.silva@example.com",
    recipientEmail: "yo.del.futuro@timeecho.internal",
    recipientName: "Juan",
    senderName: "Marco Silva",
    isRecipientLetter: true,
    viewerRole: "recipient",
    recipientArchivedAt: null,
    sharedAccessToken: "demo-marco-letter",
    scheduledAt: "2025-09-05T10:00:00.000Z",
    deliveredAt: "2025-09-05T10:00:00.000Z",
    openedAt: "2025-09-06T09:15:00.000Z",
    queuedAt: "2025-09-05T09:59:00.000Z",
    status: "opened",
    language: "es",
    timezone: "America/Bogota",
    revealHappiness: null,
    revealAnxiety: null,
    revealMotivation: null,
    isWaxBroken: true,
    createdAt: "2025-03-05T20:10:00.000Z",
    updatedAt: "2025-09-06T09:15:00.000Z",
    stampId: "personal-journal",
    emotionalSnapshot: null,
    predictions: [],
  },
];

/**
 * Returns a cloned deep copy of the initial seeds, optionally calculating
 * dynamic future dates to ensure live countdowns remain active in any test session.
 */
export function getInitialSeeds(): Letter[] {
  return JSON.parse(JSON.stringify(INITIAL_SEEDS));
}
