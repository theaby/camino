import type { CastId } from '../components/characters/cast'
import type { CefrLevel } from './types'

export type StoryLine = { kind: 'line'; speaker: CastId | 'narrator'; es: string; en: string }
export type StoryQuestion = { kind: 'question'; prompt: string; options: string[]; answer: string }
export type StoryStep = StoryLine | StoryQuestion

export type Story = {
  id: string
  level: CefrLevel
  title: string
  /** English title, shown under the Spanish one. */
  titleEn: string
  /** Opens once this lesson is finished. */
  unlockAfter: string
  setting: string
  steps: StoryStep[]
}

const line = (speaker: StoryLine['speaker'], es: string, en: string): StoryLine => ({ kind: 'line', speaker, es, en })
const ask = (prompt: string, answer: string, wrong: string[]): StoryQuestion => ({
  kind: 'question',
  prompt,
  answer,
  options: [answer, ...wrong],
})

/**
 * Short stories in Latin American Spanish with the Camino cast. Lines are read aloud and
 * every word can be tapped; questions between lines check that the story was followed.
 */
export const stories: Story[] = [
  {
    id: 'story-cafe',
    level: 'A1',
    title: 'Un café, por favor',
    titleEn: 'A coffee, please',
    unlockAfter: 'food-table',
    setting: 'Doña Rosa’s café, Mexico City',
    steps: [
      line('narrator', 'Es lunes. Lucía entra al café de Doña Rosa.', 'It’s Monday. Lucía walks into Doña Rosa’s café.'),
      line('rosa', '¡Buenos días, Lucía! ¿Cómo estás?', 'Good morning, Lucía! How are you?'),
      line('lucia', 'Bien, gracias. Pero tengo mucho sueño.', 'Fine, thanks. But I’m really sleepy.'),
      line('rosa', '¿Un café con leche?', 'A coffee with milk?'),
      line('lucia', 'Sí, por favor. Y un pan dulce.', 'Yes, please. And a sweet bread.'),
      ask('What does Lucía order first?', 'A coffee with milk and a sweet bread', [
        'A tea and a sandwich',
        'A coffee with milk and a sandwich',
        'A black coffee and a sweet bread',
      ]),
      line('rosa', 'Lo siento, no hay pan dulce hoy.', 'Sorry, there’s no sweet bread today.'),
      line('lucia', '¡Ay, no! ¿Hay tortas?', 'Oh no! Are there tortas?'),
      line('rosa', 'Sí, hay tortas de jamón y de queso.', 'Yes, there are ham tortas and cheese tortas.'),
      line('lucia', 'Una torta de queso, entonces. ¿Cuánto es?', 'A cheese torta, then. How much is it?'),
      line('rosa', 'Son ochenta pesos.', 'That’s eighty pesos.'),
      ask('Why doesn’t Lucía get a sweet bread?', 'There is none today', [
        'It is too expensive',
        'She doesn’t like it',
        'The café is closed',
      ]),
      line('lucia', 'Aquí tiene. ¡Gracias, Doña Rosa!', 'Here you go. Thanks, Doña Rosa!'),
      line('rosa', 'De nada. ¡Que tengas un buen día!', 'You’re welcome. Have a good day!'),
      ask('How much does Lucía pay?', '80 pesos', ['18 pesos', '8 pesos', '100 pesos']),
      ask('How does Doña Rosa say “there is no sweet bread”?', 'No hay pan dulce', [
        'No es pan dulce',
        'No está pan dulce',
        'No hay pan dulces',
      ]),
    ],
  },
  {
    id: 'story-donde-diego',
    level: 'A1',
    title: '¿Dónde está Diego?',
    titleEn: 'Where is Diego?',
    unlockAfter: 'a1-house-ask',
    setting: 'Lucía and Diego’s apartment',
    steps: [
      line('narrator', 'Es sábado. Lucía busca a su hermano Diego.', 'It’s Saturday. Lucía is looking for her brother Diego.'),
      line('lucia', '¡Diego! ¿Dónde estás?', 'Diego! Where are you?'),
      line('diego', '¡Estoy en mi cuarto!', 'I’m in my room!'),
      line('narrator', 'Lucía va al cuarto de Diego, pero Diego no está.', 'Lucía goes to Diego’s room, but Diego isn’t there.'),
      line('lucia', 'Diego, no estás en tu cuarto.', 'Diego, you’re not in your room.'),
      line('diego', 'Ja, ja. Estoy en la cocina.', 'Ha ha. I’m in the kitchen.'),
      ask('Where does Diego say he is first?', 'In his room', ['In the kitchen', 'In the bathroom', 'In the living room']),
      line('narrator', 'Lucía entra a la cocina. Hay pan en la mesa, pero Diego no está.', 'Lucía goes into the kitchen. There’s bread on the table, but Diego isn’t there.'),
      line('lucia', '¿Estás en el baño?', 'Are you in the bathroom?'),
      line('diego', 'No. Estoy en la sala. ¡Ven! Tengo una sorpresa.', 'No. I’m in the living room. Come! I have a surprise.'),
      line('narrator', 'En la sala, Diego tiene un pastel grande.', 'In the living room, Diego has a big cake.'),
      line('diego', '¡Feliz cumpleaños, Lucía!', 'Happy birthday, Lucía!'),
      line('lucia', '¡Ay, Diego! ¡Muchas gracias!', 'Oh, Diego! Thank you so much!'),
      ask('Why was Diego hiding?', 'He had a birthday cake for Lucía', [
        'He broke a plate in the kitchen',
        'He was asleep in his room',
        'He was doing homework in the bathroom',
      ]),
      ask('Where is the cake?', 'In the living room', ['In the kitchen', 'In Diego’s room', 'On the kitchen table']),
    ],
  },
  {
    id: 'story-partido',
    level: 'A2',
    title: 'El partido',
    titleEn: 'The match',
    unlockAfter: 'a2-weekend',
    setting: 'A school in Mexico City, Monday morning',
    steps: [
      line('narrator', 'Es lunes por la mañana. Diego llega tarde a la clase de Mateo.', 'It’s Monday morning. Diego arrives late to Mateo’s class.'),
      line('mateo', 'Buenos días, Diego. Llegas tarde otra vez.', 'Good morning, Diego. You’re late again.'),
      line('diego', 'Lo siento, profe. Ayer jugué un partido de fútbol y estoy muy cansado.', 'Sorry, teacher. Yesterday I played a soccer match and I’m really tired.'),
      line('mateo', '¿Y cómo te fue?', 'And how did it go?'),
      line('diego', '¡Ganamos tres a dos! Yo metí el último gol.', 'We won three to two! I scored the last goal.'),
      ask('Why is Diego tired?', 'He played a soccer match yesterday', [
        'He studied all night',
        'He walked to school',
        'He watched a match on TV until late',
      ]),
      line('mateo', '¡Felicidades! Pero… ¿hiciste la tarea?', 'Congratulations! But… did you do the homework?'),
      line('diego', 'Este… no. Después del partido, comimos pizza con el equipo y volví a casa muy tarde.', 'Um… no. After the match, we ate pizza with the team and I got home very late.'),
      ask('What did Diego do after the match?', 'He ate pizza with the team', [
        'He did his homework',
        'He went to the movies with Lucía',
        'He went straight to bed',
      ]),
      line('mateo', 'Mmm. Cuando yo era joven, también jugaba fútbol. Pero siempre hacía la tarea primero.', 'Hmm. When I was young, I played soccer too. But I always did my homework first.'),
      line('diego', 'Está bien, profe. Hoy la hago, se lo prometo.', 'All right, teacher. I’ll do it today, I promise.'),
      line('mateo', 'Perfecto. Y el sábado voy a ver tu próximo partido.', 'Perfect. And on Saturday I’m going to watch your next match.'),
      ask('What did Mateo always do when he was young?', 'He did his homework before soccer', [
        'He scored the last goal',
        'He arrived late to class',
        'He ate pizza after every match',
      ]),
      ask('Which form means “we won” (yesterday)?', 'Ganamos', ['Ganábamos', 'Ganaremos', 'Ganaron']),
    ],
  },
  {
    id: 'story-cami-perdida',
    level: 'A2',
    title: 'Cami está perdida',
    titleEn: 'Cami is lost',
    unlockAfter: 'a2-imp-ustedes',
    setting: 'Doña Rosa’s café, one afternoon',
    steps: [
      line('narrator', 'Una tarde, un águila entra volando al café de Doña Rosa.', 'One afternoon, an eagle flies into Doña Rosa’s café.'),
      line('rosa', '¡Ay, Dios mío! ¡Un águila!', 'Oh my goodness! An eagle!'),
      line('cami', 'Buenas tardes, señora. No se preocupe. Me llamo Cami.', 'Good afternoon, ma’am. Don’t worry. My name is Cami.'),
      line('cami', 'Estoy perdida. ¿Cómo llego al Zócalo?', 'I’m lost. How do I get to the Zócalo?'),
      ask('Where does Cami want to go?', 'To the Zócalo', ['To the airport', 'To Lucía’s house', 'To the market']),
      line('rosa', 'Es fácil. Sal del café y dobla a la derecha.', 'It’s easy. Leave the café and turn right.'),
      line('lucia', 'Después, sigue derecho dos cuadras.', 'Then go straight for two blocks.'),
      line('rosa', 'El Zócalo está al lado de la catedral.', 'The Zócalo is next to the cathedral.'),
      ask('What are the first directions?', 'Leave the café and turn right', [
        'Leave the café and turn left',
        'Go straight three blocks',
        'Take the bus to the cathedral',
      ]),
      line('cami', '¡Muchas gracias! ¿Me dan un café antes? Volé mucho hoy.', 'Thank you so much! Could I have a coffee first? I flew a lot today.'),
      line('rosa', 'Claro. Siéntate aquí. ¿Con leche?', 'Of course. Sit here. With milk?'),
      line('cami', 'Sin leche, por favor. Las águilas tomamos el café negro.', 'No milk, please. We eagles drink our coffee black.'),
      ask('How does Cami take her coffee?', 'Black, without milk', ['With milk', 'With milk and sugar', 'She doesn’t drink coffee']),
      ask('Doña Rosa tells Cami “Leave!” (tú). Which form does she use?', 'Sal', ['Sales', 'Salga', 'Salir']),
    ],
  },
]

export function storyById(id: string): Story | undefined {
  return stories.find((story) => story.id === id)
}

export function isStoryUnlocked(story: Story, completedLessons: readonly string[]): boolean {
  return completedLessons.includes(story.unlockAfter)
}
