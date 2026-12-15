import { hashSeed, shuffle } from '../lib/shuffle'
import { CEFR_LEVELS, type CefrLevel } from './types'

export type CheckItem = {
  id: string
  level: CefrLevel
  prompt: string
  promptLang?: 'en' | 'es'
  options: string[]
  answer: string
}

export const placementItems: CheckItem[] = [
  { id: 'place-a1-1', level: 'A1', prompt: 'Hello', options: ['Hola', 'Adiós', 'Gracias', 'Ayer'], answer: 'Hola' },
  { id: 'place-a1-2', level: 'A1', prompt: 'I am well', options: ['Estoy bien', 'Soy bien', 'Fui bien', 'Estaba bien'], answer: 'Estoy bien' },
  { id: 'place-a1-3', level: 'A1', prompt: "I'm from Mexico", options: ['Soy de México', 'Estoy de México', 'Fui de México', 'Era México'], answer: 'Soy de México' },
  { id: 'place-a1-4', level: 'A1', prompt: 'My head hurts', options: ['Me duele la cabeza', 'Duele me la cabeza', 'Tengo cabeza ayer', 'Soy dolor'], answer: 'Me duele la cabeza' },
  { id: 'place-a1-5', level: 'A1', prompt: 'There is no bread', options: ['No hay pan', 'No es pan', 'No estoy pan', 'Había pan ayer'], answer: 'No hay pan' },
  { id: 'place-a1-6', level: 'A1', prompt: 'We have two children', options: ['Tenemos dos hijos', 'Somos dos hijos', 'Hay dos hijos', 'Tienen dos hijos'], answer: 'Tenemos dos hijos' },
  { id: 'place-a1-7', level: 'A1', prompt: 'Where is the bathroom?', options: ['¿Dónde está el baño?', '¿Dónde es el baño?', '¿Qué está el baño?', '¿Dónde están el baño?'], answer: '¿Dónde está el baño?' },
  { id: 'place-a1-8', level: 'A1', prompt: 'I want to eat', options: ['Quiero comer', 'Quiero como', 'Quiero a comer', 'Quiere comer'], answer: 'Quiero comer' },
  { id: 'place-a1-9', level: 'A1', prompt: 'She is tall', options: ['Ella es alta', 'Ella está alta', 'Ella es alto', 'Ella son altas'], answer: 'Ella es alta' },
  { id: 'place-a1-10', level: 'A1', prompt: 'I like coffee', options: ['Me gusta el café', 'Me gustan el café', 'Yo gusto el café', 'Le gusta el café'], answer: 'Me gusta el café' },
  { id: 'place-a2-1', level: 'A2', prompt: 'Yesterday I spoke', options: ['Ayer hablé', 'Ayer hablo', 'Ayer hablaba', 'Ayer hablaré'], answer: 'Ayer hablé' },
  { id: 'place-a2-2', level: 'A2', prompt: 'When I was a child, I lived here', options: ['Cuando era niño, vivía aquí', 'Cuando fui niño, viví aquí', 'Cuando soy niño, vivo aquí', 'Cuando era niño, viviría aquí'], answer: 'Cuando era niño, vivía aquí' },
  { id: 'place-a2-3', level: 'A2', prompt: 'I like the books', options: ['Me gustan los libros', 'Me gusta los libros', 'Gusto los libros', 'Me gustó los libros'], answer: 'Me gustan los libros' },
  { id: 'place-a2-4', level: 'A2', prompt: "Don't go!", options: ['¡No vayas!', '¡No vas!', '¡No ve!', '¡No ir!'], answer: '¡No vayas!' },
  { id: 'place-a2-5', level: 'A2', prompt: 'I give it to her', options: ['Se lo doy', 'Le lo doy', 'Lo le doy', 'Se le doy'], answer: 'Se lo doy' },
  { id: 'place-a2-6', level: 'A2', prompt: 'We used to play every day', options: ['Jugábamos todos los días', 'Jugamos todos los días', 'Jugaríamos todos los días', 'Jugábamos todo el día'], answer: 'Jugábamos todos los días' },
  { id: 'place-a2-7', level: 'A2', prompt: 'Tell me! (tú)', options: ['¡Dime!', '¡Me di!', '¡Dice me!', '¡Dices!'], answer: '¡Dime!' },
  { id: 'place-a2-8', level: 'A2', prompt: 'It is colder than yesterday', options: ['Hace más frío que ayer', 'Es más frío que ayer', 'Hace más frío de ayer', 'Hace tan frío que ayer'], answer: 'Hace más frío que ayer' },
  { id: 'place-a2-9', level: 'A2', prompt: 'I bought it (the shirt) yesterday', options: ['La compré ayer', 'Lo compré ayer', 'La compro ayer', 'Compré la ayer'], answer: 'La compré ayer' },
  { id: 'place-a2-10', level: 'A2', prompt: 'They are eating right now', options: ['Están comiendo ahora', 'Son comiendo ahora', 'Están comer ahora', 'Están comidos ahora'], answer: 'Están comiendo ahora' },
  { id: 'place-b1-1', level: 'B1', prompt: 'Tomorrow I will travel', options: ['Mañana viajaré', 'Mañana viajaría', 'Mañana viajé', 'Mañana viajara'], answer: 'Mañana viajaré' },
  { id: 'place-b1-2', level: 'B1', prompt: 'I would like a coffee', options: ['Me gustaría un café', 'Me gusta un café', 'Me gustó un café', 'Me gustará un café'], answer: 'Me gustaría un café' },
  { id: 'place-b1-3', level: 'B1', prompt: 'This gift is for you', options: ['Este regalo es para ti', 'Este regalo es por ti', 'Este regalo está para ti', 'Este regalo fue para ti'], answer: 'Este regalo es para ti' },
  { id: 'place-b1-4', level: 'B1', prompt: 'You should rest', options: ['Deberías descansar', 'Debías descansar', 'Deberías descansado', 'Deberás descansar'], answer: 'Deberías descansar' },
  { id: 'place-b1-5', level: 'B1', prompt: 'She said that she would arrive late', options: ['Dijo que llegaría tarde', 'Dijo que llegara tarde', 'Dijo que llegue tarde', 'Dice que llegó tarde'], answer: 'Dijo que llegaría tarde' },
  { id: 'place-b1-6', level: 'B1', prompt: 'If I have time, I will call you', options: ['Si tengo tiempo, te llamaré', 'Si tendré tiempo, te llamo', 'Si tuviera tiempo, te llamaré', 'Si tengo tiempo, te llamaría'], answer: 'Si tengo tiempo, te llamaré' },
  { id: 'place-b1-7', level: 'B1', prompt: 'I have been studying for two years', options: ['Llevo dos años estudiando', 'Llevo dos años estudiado', 'Llevé dos años estudiando', 'Llevo dos años a estudiar'], answer: 'Llevo dos años estudiando' },
  { id: 'place-b1-8', level: 'B1', prompt: 'The museum was closed', options: ['El museo estaba cerrado', 'El museo era cerrado', 'El museo estaba cerrando', 'El museo estuvo cerrando'], answer: 'El museo estaba cerrado' },
  { id: 'place-b1-9', level: 'B1', prompt: 'I am looking for a job', options: ['Busco trabajo', 'Busco para trabajo', 'Busco por trabajo', 'Buscaba trabajo'], answer: 'Busco trabajo' },
  { id: 'place-b1-10', level: 'B1', prompt: 'He told me to wait', options: ['Me dijo que esperara', 'Me dijo que esperaba', 'Me dijo que esperaré', 'Me dice que espere'], answer: 'Me dijo que esperara' },
  { id: 'place-b2-1', level: 'B2', prompt: 'I want you to come', options: ['Quiero que vengas', 'Quiero que vienes', 'Quiero que vinieras', 'Quiero que vendrás'], answer: 'Quiero que vengas' },
  { id: 'place-b2-2', level: 'B2', prompt: 'I doubt that it is true', options: ['Dudo que sea verdad', 'Dudo que es verdad', 'Dudo que será verdad', 'Dudo que fue verdad'], answer: 'Dudo que sea verdad' },
  { id: 'place-b2-3', level: 'B2', prompt: 'the book that I read', options: ['el libro que leí', 'el libro quien leí', 'el libro cuyo leí', 'el libro lo que leí'], answer: 'el libro que leí' },
  { id: 'place-b2-4', level: 'B2', prompt: 'It makes me glad that you come', options: ['Me alegra que vengas', 'Me alegra que vienes', 'Sé que vengas', 'Dudo que vienes'], answer: 'Me alegra que vengas' },
  { id: 'place-b2-5', level: 'B2', prompt: 'When you arrive, call me', options: ['Cuando llegues, llámame', 'Cuando llegas, llámame', 'Cuando llegaste, llámame', 'Cuando llegarás, llámame'], answer: 'Cuando llegues, llámame' },
  { id: 'place-b2-6', level: 'B2', prompt: 'I am looking for someone who speaks Japanese (anyone)', options: ['Busco a alguien que hable japonés', 'Busco a alguien que habla japonés', 'Busco a alguien quien hable japonés', 'Busco a alguien que hablara japonés'], answer: 'Busco a alguien que hable japonés' },
  { id: 'place-b2-7', level: 'B2', prompt: 'Even if it is expensive, I will buy it', options: ['Aunque sea caro, lo compraré', 'Aunque es caro, lo compraré', 'Aunque fuera caro, lo compro', 'Aunque será caro, lo compraré'], answer: 'Aunque sea caro, lo compraré' },
  { id: 'place-b2-8', level: 'B2', prompt: 'It is not that I don’t want to', options: ['No es que no quiera', 'No es que no quiero', 'No es que no querré', 'No es que no quise'], answer: 'No es que no quiera' },
  { id: 'place-b2-9', level: 'B2', prompt: 'They had already eaten when we arrived', options: ['Ya habían comido cuando llegamos', 'Ya han comido cuando llegamos', 'Ya comían cuando llegamos', 'Ya habrán comido cuando llegamos'], answer: 'Ya habían comido cuando llegamos' },
  { id: 'place-b2-10', level: 'B2', prompt: 'so that you understand', promptLang: 'en', options: ['para que entiendas', 'para que entiendes', 'para entiendas', 'por que entiendas'], answer: 'para que entiendas' },
  { id: 'place-c1-1', level: 'C1', prompt: 'Even if it rains, I will go out', options: ['Aunque llueva, saldré', 'Aunque llueve, saldré', 'Aunque lloviera, salí', 'Aunque llovería, saldré'], answer: 'Aunque llueva, saldré' },
  { id: 'place-c1-2', level: 'C1', prompt: 'If I had known, I would have called', options: ['Si lo hubiera sabido, habría llamado', 'Si lo habría sabido, habría llamado', 'Si lo supiera, habría llamado', 'Si lo sabía, habría llamado'], answer: 'Si lo hubiera sabido, habría llamado' },
  { id: 'place-c1-3', level: 'C1', prompt: 'however', promptLang: 'en', options: ['sin embargo', 'por lo tanto', 'a menos que', 'cuyo'], answer: 'sin embargo' },
  { id: 'place-c1-4', level: 'C1', prompt: 'provided that', promptLang: 'en', options: ['con tal de que', 'por más que', 'es decir', 'cuyo'], answer: 'con tal de que' },
  { id: 'place-c1-5', level: 'C1', prompt: 'as if he were an expert', options: ['como si fuera experto', 'como si es experto', 'como si sería experto', 'como si fue experto'], answer: 'como si fuera experto' },
  { id: 'place-c1-6', level: 'C1', prompt: 'If you had studied, you would pass now', options: ['Si hubieras estudiado, ahora aprobarías', 'Si habrías estudiado, ahora aprobarías', 'Si estudiaras, ahora habrías aprobado', 'Si hubieras estudiado, ahora apruebas'], answer: 'Si hubieras estudiado, ahora aprobarías' },
  { id: 'place-c1-7', level: 'C1', prompt: 'I would never have imagined it', options: ['Nunca lo habría imaginado', 'Nunca lo había imaginado', 'Nunca lo habré imaginado', 'Nunca lo haya imaginado'], answer: 'Nunca lo habría imaginado' },
  { id: 'place-c1-8', level: 'C1', prompt: 'He left without anyone noticing', options: ['Se fue sin que nadie se diera cuenta', 'Se fue sin que nadie se dio cuenta', 'Se fue sin que nadie se dé cuenta', 'Se fue sin que nadie se daría cuenta'], answer: 'Se fue sin que nadie se diera cuenta' },
  { id: 'place-c1-9', level: 'C1', prompt: 'It is worth noting that…', options: ['Cabe señalar que…', 'Cabe señalando que…', 'Cabe que señalar…', 'Quepa señalar que…'], answer: 'Cabe señalar que…' },
  { id: 'place-c1-10', level: 'C1', prompt: 'the more you practice, the better you speak', options: ['cuanto más practicas, mejor hablas', 'cuanto más practicas, más mejor hablas', 'tanto más practicas, mejor hablas', 'cuanto más practicas, lo mejor hablas'], answer: 'cuanto más practicas, mejor hablas' },
  { id: 'place-c2-1', level: 'C2', prompt: 'one might say', promptLang: 'en', options: ['cabría decir', 'sin lugar a dudas', 'meter la pata', 'de golpe'], answer: 'cabría decir' },
  { id: 'place-c2-2', level: 'C2', prompt: 'to hit the nail on the head', options: ['dar en el clavo', 'meter la pata', 'tomar el pelo', 'no pegar ojo'], answer: 'dar en el clavo' },
  { id: 'place-c2-3', level: 'C2', prompt: 'which (referring to a whole clause)', promptLang: 'en', options: ['lo cual', 'cuyo', 'quien', 'donde'], answer: 'lo cual' },
  { id: 'place-c2-4', level: 'C2', prompt: 'It seems that the plan works', options: ['Parece ser que el plan funciona', 'Parece ser que el plan funcione', 'Parecer ser que el plan funciona', 'Parece que ser el plan funciona'], answer: 'Parece ser que el plan funciona' },
  { id: 'place-c2-5', level: 'C2', prompt: 'to qualify / nuance a claim', options: ['matizar', 'meter la pata', 'tomar el pelo', 'echar de menos'], answer: 'matizar' },
  { id: 'place-c2-6', level: 'C2', prompt: 'to pull someone’s leg', promptLang: 'en', options: ['tomarle el pelo a alguien', 'echarle una mano a alguien', 'meterle la pata a alguien', 'darle en el clavo a alguien'], answer: 'tomarle el pelo a alguien' },
  { id: 'place-c2-7', level: 'C2', prompt: 'grudgingly', promptLang: 'en', options: ['a regañadientes', 'a sabiendas', 'a tientas', 'a ciegas'], answer: 'a regañadientes' },
  { id: 'place-c2-8', level: 'C2', prompt: 'Should you have any questions, contact us (usted)', options: ['De tener alguna duda, contáctenos', 'De tener alguna duda, contáctanos', 'De tuviera alguna duda, contáctenos', 'Con tener alguna duda, contáctenos'], answer: 'De tener alguna duda, contáctenos' },
  { id: 'place-c2-9', level: 'C2', prompt: 'not to mention', promptLang: 'en', options: ['por no hablar de', 'por no decir', 'sin más', 'ni hablar'], answer: 'por no hablar de' },
  { id: 'place-c2-10', level: 'C2', prompt: 'He acted as though nothing had happened', options: ['Actuó como si nada hubiera pasado', 'Actuó como si nada había pasado', 'Actuó como si nada habría pasado', 'Actuó como que nada hubiera pasado'], answer: 'Actuó como si nada hubiera pasado' },
]

export const testOutItems: CheckItem[] = [
  { id: 'out-a1-1', level: 'A1', prompt: 'Monday', options: ['lunes', 'martes', 'domingo', 'viernes'], answer: 'lunes' },
  { id: 'out-a1-2', level: 'A1', prompt: 'I live', options: ['vivo', 'vive', 'viví', 'vivía'], answer: 'vivo' },
  { id: 'out-a1-3', level: 'A1', prompt: 'The hotel is here', options: ['El hotel está aquí', 'El hotel es aquí', 'El hotel fue aquí', 'El hotel sería aquí'], answer: 'El hotel está aquí' },
  { id: 'out-a1-4', level: 'A1', prompt: "It's one o'clock", options: ['Es la una', 'Son las una', 'Es las una', 'Fue la una'], answer: 'Es la una' },
  { id: 'out-a1-5', level: 'A1', prompt: 'kitchen', options: ['cocina', 'salón', 'jardín', 'abrigo'], answer: 'cocina' },
  { id: 'out-a1-6', level: 'A1', prompt: 'I am wearing a shirt', options: ['Llevo una camisa', 'Soy una camisa', 'Compré una camisa ayer', 'Llevaré una camisa'], answer: 'Llevo una camisa' },
  { id: 'out-a1-7', level: 'A1', prompt: '15', options: ['quince', 'once', 'treinta', 'cien'], answer: 'quince' },
  { id: 'out-a1-8', level: 'A1', prompt: 'My address is…', options: ['Mi dirección es…', 'Mi teléfono fue…', 'Había dirección…', 'Sería dirección…'], answer: 'Mi dirección es…' },
  { id: 'out-a1-9', level: 'A1', prompt: 'I am twenty years old', options: ['Tengo veinte años', 'Soy veinte años', 'Estoy veinte años', 'Tengo veinte año'], answer: 'Tengo veinte años' },
  { id: 'out-a1-10', level: 'A1', prompt: 'the red car', options: ['el carro rojo', 'el rojo carro', 'la carro roja', 'el carro roja'], answer: 'el carro rojo' },
  { id: 'out-a1-11', level: 'A1', prompt: 'We are tired', options: ['Estamos cansados', 'Somos cansados', 'Estamos cansado', 'Están cansados'], answer: 'Estamos cansados' },
  { id: 'out-a1-12', level: 'A1', prompt: 'Thursday', options: ['jueves', 'martes', 'miércoles', 'sábado'], answer: 'jueves' },
  { id: 'out-a1-13', level: 'A1', prompt: 'Can you help me? (tú)', options: ['¿Me puedes ayudar?', '¿Me puedo ayudar?', '¿Te puedes ayudar?', '¿Me puedes ayudo?'], answer: '¿Me puedes ayudar?' },
  { id: 'out-a1-14', level: 'A1', prompt: 'She goes to work by bus', options: ['Va al trabajo en autobús', 'Va a el trabajo en autobús', 'Voy al trabajo en autobús', 'Va al trabajo de autobús'], answer: 'Va al trabajo en autobús' },
  { id: 'out-a2-1', level: 'A2', prompt: 'I went', options: ['Fui', 'Voy', 'Iba', 'Iré'], answer: 'Fui' },
  { id: 'out-a2-2', level: 'A2', prompt: 'I get up', options: ['Me levanto', 'Me levanté', 'Levanto me', 'Me levantaba'], answer: 'Me levanto' },
  { id: 'out-a2-3', level: 'A2', prompt: 'more than', options: ['más que', 'menos que', 'tan como', 'para que'], answer: 'más que' },
  { id: 'out-a2-4', level: 'A2', prompt: 'I used to have', options: ['tenía', 'tuve', 'tengo', 'tendré'], answer: 'tenía' },
  { id: 'out-a2-5', level: 'A2', prompt: 'Come! (tú)', options: ['Ven', 'Vienes', 'Vaya', 'Viene'], answer: 'Ven' },
  { id: 'out-a2-6', level: 'A2', prompt: 'You give me', options: ['Me das', 'Te doy', 'Le das', 'Das me'], answer: 'Me das' },
  { id: 'out-a2-7', level: 'A2', prompt: 'soccer / football', options: ['fútbol', 'tarea', 'oficina', 'recibo'], answer: 'fútbol' },
  { id: 'out-a2-8', level: 'A2', prompt: 'I was reading when you called', options: ['Leía cuando llamaste', 'Leí cuando llamabas', 'Leo cuando llamaste', 'Leía cuando llamas'], answer: 'Leía cuando llamaste' },
  { id: 'out-a2-9', level: 'A2', prompt: 'the best restaurant', options: ['el mejor restaurante', 'el más bueno restaurante', 'el mayor restaurante', 'el más mejor restaurante'], answer: 'el mejor restaurante' },
  { id: 'out-a2-10', level: 'A2', prompt: 'Don’t touch it! (tú)', options: ['¡No lo toques!', '¡No lo tocas!', '¡No tócalo!', '¡No lo toque!'], answer: '¡No lo toques!' },
  { id: 'out-a2-11', level: 'A2', prompt: 'I’m going to call her', options: ['Voy a llamarla', 'Voy llamarla', 'Voy a la llamar', 'Iba a llamarla'], answer: 'Voy a llamarla' },
  { id: 'out-a2-12', level: 'A2', prompt: 'It’s raining', options: ['Está lloviendo', 'Es lloviendo', 'Está llover', 'Estaba lloviendo'], answer: 'Está lloviendo' },
  { id: 'out-a2-13', level: 'A2', prompt: 'nobody', options: ['nadie', 'nada', 'nunca', 'alguien'], answer: 'nadie' },
  { id: 'out-a2-14', level: 'A2', prompt: 'I need to go to the doctor', options: ['Necesito ir al médico', 'Necesito a ir al médico', 'Necesito voy al médico', 'Necesité ir al médico'], answer: 'Necesito ir al médico' },
  { id: 'out-b1-1', level: 'B1', prompt: 'I have eaten', options: ['He comido', 'Había comido', 'Habré comido', 'Haya comido'], answer: 'He comido' },
  { id: 'out-b1-2', level: 'B1', prompt: 'for three hours', options: ['por tres horas', 'para tres horas', 'por tres hora', 'hace tres horas'], answer: 'por tres horas' },
  { id: 'out-b1-3', level: 'B1', prompt: 'I will have', options: ['tendré', 'tuve', 'tenía', 'tenga'], answer: 'tendré' },
  { id: 'out-b1-4', level: 'B1', prompt: 'I agree', options: ['Estoy de acuerdo', 'Soy de acuerdo', 'Estoy en acuerdo', 'Estoy acuerdo'], answer: 'Estoy de acuerdo' },
  { id: 'out-b1-5', level: 'B1', prompt: 'I recommend (to you)', options: ['te recomiendo', 'te recomendé', 'me recomiendas', 'te recomiende'], answer: 'te recomiendo' },
  { id: 'out-b1-6', level: 'B1', prompt: 'that’s why', options: ['por eso', 'para eso', 'por ese', 'pero eso'], answer: 'por eso' },
  { id: 'out-b1-7', level: 'B1', prompt: 'luggage / baggage', options: ['equipaje', 'equipo', 'pasaje', 'paquete'], answer: 'equipaje' },
  { id: 'out-b1-8', level: 'B1', prompt: 'I would go, but I’m busy', options: ['Iría, pero estoy ocupado', 'Iré, pero estoy ocupado', 'Iría, pero soy ocupado', 'Fuera, pero estoy ocupado'], answer: 'Iría, pero estoy ocupado' },
  { id: 'out-b1-9', level: 'B1', prompt: 'I have to leave at five', options: ['Tengo que salir a las cinco', 'Tengo salir a las cinco', 'Tengo de salir a las cinco', 'Tuve que salir a las cinco'], answer: 'Tengo que salir a las cinco' },
  { id: 'out-b1-10', level: 'B1', prompt: 'while', options: ['mientras', 'después', 'todavía', 'aunque'], answer: 'mientras' },
  { id: 'out-b1-11', level: 'B1', prompt: 'appointment (at the doctor)', options: ['cita', 'receta', 'cuenta', 'fecha'], answer: 'cita' },
  { id: 'out-b1-12', level: 'B1', prompt: 'It’s been raining since Monday', options: ['Llueve desde el lunes', 'Llueve hace el lunes', 'Llueve de el lunes', 'Llueve por el lunes'], answer: 'Llueve desde el lunes' },
  { id: 'out-b1-13', level: 'B1', prompt: 'I’m thinking about you', options: ['Pienso en ti', 'Pienso de ti', 'Pienso a ti', 'Pienso en tú'], answer: 'Pienso en ti' },
  { id: 'out-b1-14', level: 'B1', prompt: 'They will say it', options: ['Lo dirán', 'Lo decirán', 'Lo dijeron', 'Lo dirían'], answer: 'Lo dirán' },
  { id: 'out-b2-1', level: 'B2', prompt: 'I hope you are well', options: ['Espero que estés bien', 'Espero que estás bien', 'Sé que estés bien', 'Quiero que estás'], answer: 'Espero que estés bien' },
  { id: 'out-b2-2', level: 'B2', prompt: 'I had already left', options: ['Ya había salido', 'Ya he salido', 'Ya habré salido', 'Ya hubiera salido'], answer: 'Ya había salido' },
  { id: 'out-b2-3', level: 'B2', prompt: 'whose', options: ['cuyo', 'que', 'quien', 'sin embargo'], answer: 'cuyo' },
  { id: 'out-b2-4', level: 'B2', prompt: 'I know that it is true', options: ['Sé que es verdad', 'Sé que sea verdad', 'Dudo que es verdad', 'No creo que es verdad'], answer: 'Sé que es verdad' },
  { id: 'out-b2-5', level: 'B2', prompt: 'what / that which', options: ['lo que', 'cuyo', 'quien', 'hasta que'], answer: 'lo que' },
  { id: 'out-b2-6', level: 'B2', prompt: 'in other words', options: ['es decir', 'hasta que', 'cuyo', 'ojalá'], answer: 'es decir' },
  { id: 'out-b2-7', level: 'B2', prompt: 'as soon as', options: ['en cuanto', 'cuyo', 'sin embargo', 'aunque'], answer: 'en cuanto' },
  { id: 'out-b2-8', level: 'B2', prompt: 'It’s likely that they’ll arrive late', options: ['Es probable que lleguen tarde', 'Es probable que llegan tarde', 'Es probable que llegarán tarde', 'Es probable que llegaron tarde'], answer: 'Es probable que lleguen tarde' },
  { id: 'out-b2-9', level: 'B2', prompt: 'before you leave (tú)', options: ['antes de que te vayas', 'antes de que te vas', 'antes de que te irás', 'antes de que te fueras'], answer: 'antes de que te vayas' },
  { id: 'out-b2-10', level: 'B2', prompt: 'I’m glad you’re here', options: ['Me alegro de que estés aquí', 'Me alegro de que estás aquí', 'Me alegro de que eres aquí', 'Me alegro de que estarás aquí'], answer: 'Me alegro de que estés aquí' },
  { id: 'out-b2-11', level: 'B2', prompt: 'I’d like you to help me', options: ['Me gustaría que me ayudaras', 'Me gustaría que me ayudas', 'Me gusta que me ayudaras', 'Me gustaría que me ayudarás'], answer: 'Me gustaría que me ayudaras' },
  { id: 'out-b2-12', level: 'B2', prompt: 'whoever', options: ['quienquiera que', 'cualquier cosa que', 'cuyo', 'comoquiera que'], answer: 'quienquiera que' },
  { id: 'out-b2-13', level: 'B2', prompt: 'nevertheless', options: ['sin embargo', 'sin duda', 'por lo tanto', 'además'], answer: 'sin embargo' },
  { id: 'out-b2-14', level: 'B2', prompt: 'They will have finished by Friday', options: ['Habrán terminado para el viernes', 'Habían terminado para el viernes', 'Habrían terminado para el viernes', 'Terminaron para el viernes'], answer: 'Habrán terminado para el viernes' },
  { id: 'out-c1-1', level: 'C1', prompt: 'unless', options: ['a menos que', 'sin embargo', 'por lo tanto', 'cuyo'], answer: 'a menos que' },
  { id: 'out-c1-2', level: 'C1', prompt: 'If I had time, I would travel', options: ['Si tuviera tiempo, viajaría', 'Si tengo tiempo, viajaría', 'Si habría tiempo, viajo', 'Si tuve, viajé'], answer: 'Si tuviera tiempo, viajaría' },
  { id: 'out-c1-3', level: 'C1', prompt: 'therefore', options: ['por lo tanto', 'sin embargo', 'aunque', 'a menos que'], answer: 'por lo tanto' },
  { id: 'out-c1-4', level: 'C1', prompt: 'A text to a friend: send me the file', options: ['¿Me mandas el archivo?', 'Le agradecería que me remitiera el archivo', '¿Podría usted enviármelo?', 'Les ruego me lo hagan llegar'], answer: '¿Me mandas el archivo?' },
  { id: 'out-c1-5', level: 'C1', prompt: 'no matter how much', options: ['por más que', 'por lo tanto', 'es decir', 'cuyo'], answer: 'por más que' },
  { id: 'out-c1-6', level: 'C1', prompt: 'consequently', options: ['por consiguiente', 'por más que', 'cuyo', 'ojalá'], answer: 'por consiguiente' },
  { id: 'out-c1-7', level: 'C1', prompt: 'I wanted you to come', options: ['Quería que vinieras', 'Quería que vienes', 'Quería que vengas', 'Quería que venías'], answer: 'Quería que vinieras' },
  { id: 'out-c1-8', level: 'C1', prompt: 'in case it rains', options: ['en caso de que llueva', 'en caso de que llueve', 'en caso de que lloverá', 'en caso de llueva'], answer: 'en caso de que llueva' },
  { id: 'out-c1-9', level: 'C1', prompt: 'I would have gone if they had invited me', options: ['Habría ido si me hubieran invitado', 'Habría ido si me habrían invitado', 'Habría ido si me invitaran', 'Habré ido si me hubieran invitado'], answer: 'Habría ido si me hubieran invitado' },
  { id: 'out-c1-10', level: 'C1', prompt: 'Formal email: I look forward to your reply', options: ['Quedo a la espera de su respuesta', 'Espero tu respuesta, ¡besos!', 'Estoy esperando tu respuesta ya', '¿Me contestas?'], answer: 'Quedo a la espera de su respuesta' },
  { id: 'out-c1-11', level: 'C1', prompt: 'to take into account', options: ['tener en cuenta', 'dar cuenta', 'darse cuenta', 'echar cuenta'], answer: 'tener en cuenta' },
  { id: 'out-c1-12', level: 'C1', prompt: 'as far as I know', options: ['que yo sepa', 'que yo sé', 'lo que sepa', 'según sepa'], answer: 'que yo sepa' },
  { id: 'out-c1-13', level: 'C1', prompt: 'It’s not that it was bad; it’s that it arrived late', options: ['No es que fuera malo; es que llegó tarde', 'No es que era malo; es que llegó tarde', 'No es que fue malo; es que llegara tarde', 'No es que fuera malo; es que llegara tarde'], answer: 'No es que fuera malo; es que llegó tarde' },
  { id: 'out-c1-14', level: 'C1', prompt: 'She spoke as if she knew everything', options: ['Hablaba como si lo supiera todo', 'Hablaba como si lo sabía todo', 'Hablaba como si lo sepa todo', 'Hablaba como si lo sabría todo'], answer: 'Hablaba como si lo supiera todo' },
  { id: 'out-c2-1', level: 'C2', prompt: 'cohesion', options: ['cohesión', 'errata', 'falacia', 'acta'], answer: 'cohesión' },
  { id: 'out-c2-2', level: 'C2', prompt: 'to a certain extent', options: ['en cierta medida', 'sin lugar a dudas', 'de golpe', 'en absoluto'], answer: 'en cierta medida' },
  { id: 'out-c2-3', level: 'C2', prompt: 'abstract / summary (academic)', options: ['resumen', 'reseña', 'resultado', 'índice'], answer: 'resumen' },
  { id: 'out-c2-4', level: 'C2', prompt: 'passive voice', options: ['voz pasiva', 'tomar el pelo', 'de golpe', 'meter la pata'], answer: 'voz pasiva' },
  { id: 'out-c2-5', level: 'C2', prompt: 'without a doubt', options: ['sin lugar a dudas', 'en absoluto', 'a regañadientes', 'de golpe'], answer: 'sin lugar a dudas' },
  { id: 'out-c2-6', level: 'C2', prompt: 'bias', options: ['sesgo', 'errata', 'acta', 'anexo'], answer: 'sesgo' },
  { id: 'out-c2-7', level: 'C2', prompt: 'will have done (fut. perfecto)', options: ['habrá hecho', 'habría hecho', 'había hecho', 'haya hecho'], answer: 'habrá hecho' },
  { id: 'out-c2-8', level: 'C2', prompt: 'to put your foot in it', options: ['meter la pata', 'meter la mano', 'estirar la pata', 'echar una mano'], answer: 'meter la pata' },
  { id: 'out-c2-9', level: 'C2', prompt: 'Had I known, I would not have come', options: ['De haberlo sabido, no habría venido', 'De saberlo, no he venido', 'Por haberlo sabido, no habría venido', 'De haberlo sabido, no vendría'], answer: 'De haberlo sabido, no habría venido' },
  { id: 'out-c2-10', level: 'C2', prompt: 'in light of', options: ['a la luz de', 'a falta de', 'a raíz de', 'a costa de'], answer: 'a la luz de' },
  { id: 'out-c2-11', level: 'C2', prompt: 'notwithstanding / nonetheless', options: ['no obstante', 'no solo', 'no sea que', 'sin más'], answer: 'no obstante' },
  { id: 'out-c2-12', level: 'C2', prompt: 'to beat around the bush', options: ['andarse por las ramas', 'ir al grano', 'tirar la toalla', 'echar leña al fuego'], answer: 'andarse por las ramas' },
  { id: 'out-c2-13', level: 'C2', prompt: 'premise', options: ['premisa', 'promesa', 'prisa', 'prensa'], answer: 'premisa' },
  { id: 'out-c2-14', level: 'C2', prompt: 'Whatever you decide, I’ll support you', options: ['Decidas lo que decidas, te apoyaré', 'Decides lo que decides, te apoyaré', 'Decidas lo que decides, te apoyaré', 'Decidieras lo que decidas, te apoyo'], answer: 'Decidas lo que decidas, te apoyaré' },
]

/** Items asked per level in one placement run, drawn from a larger bank. */
export const PLACEMENT_PER_LEVEL = 5
/** Items asked in one test-out run, drawn from a larger bank. */
export const TEST_OUT_COUNT = 10
/** Testing out skips a whole level, so it needs four of five right, not two of three. */
export const TEST_OUT_PASS = 0.8

/** A varied set for each run: `perLevel` items from each level, in level order, chosen with `seed`. */
export function drawItems(items: readonly CheckItem[], perLevel: number, seed: number): CheckItem[] {
  return CEFR_LEVELS.flatMap((level) => shuffle(itemsForLevel(items, level), hashSeed(`${level}:${seed}`)).slice(0, perLevel))
}

export function testOutCleared(items: readonly CheckItem[], answers: Record<string, string>): boolean {
  if (items.length === 0) return false
  return correctCount(items, answers) >= Math.ceil(items.length * TEST_OUT_PASS)
}

export function correctCount(items: readonly CheckItem[], answers: Record<string, string>): number {
  return items.filter((item) => answers[item.id] === item.answer).length
}

/** At least two thirds right. Three items need two; four items need three. */
export function quizCleared(items: readonly CheckItem[], answers: Record<string, string>): boolean {
  if (items.length === 0) return false
  return correctCount(items, answers) * 3 >= items.length * 2
}

export function itemsForLevel(items: readonly CheckItem[], level: CefrLevel): CheckItem[] {
  return items.filter((item) => item.level === level)
}

export function levelCleared(level: CefrLevel, answers: Record<string, string>, items: readonly CheckItem[] = placementItems): boolean {
  return quizCleared(itemsForLevel(items, level), answers)
}

/** First level the learner has not cleared. Passing C2 still starts at C2. */
export function startingLevel(answers: Record<string, string>, items: readonly CheckItem[] = placementItems): CefrLevel {
  for (const level of CEFR_LEVELS) {
    if (!levelCleared(level, answers, items)) return level
  }
  return 'C2'
}

export function levelsBefore(level: CefrLevel): CefrLevel[] {
  const index = CEFR_LEVELS.indexOf(level)
  return CEFR_LEVELS.slice(0, Math.max(0, index))
}
