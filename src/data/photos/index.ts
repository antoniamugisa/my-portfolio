const base = '../../assets/photos';

/** Small grid images, about 330KB for all of them. */
const thumbs = import.meta.glob<string>('../../assets/photos/thumbs/*.webp', { eager: true, import: 'default' });
/** Full-size images, each fetched when its photo is opened. */
const full = import.meta.glob<string>('../../assets/photos/*.webp', { import: 'default' });

const photo = (id: string, title: string, file: string) => ({
  id,
  title,
  thumb: thumbs[`${base}/thumbs/${file}.webp`],
  loadFull: full[`${base}/${file}.webp`],
});

export type Photo = ReturnType<typeof photo>;

/** To add one, put it in src/assets/photos as a .webp, with a 480px copy in thumbs/, and add a line here. */
export const photos: Photo[] = [
  photo('photo-3', 'Moi', 'C904134-R1-32-33A'),
  photo('photo-1', "Jasmine's graduation", '73b4564c-b604-4f71-a0fb-f697914a6b90'),
  photo('photo-2', 'Lights in the house', 'C904134-R1-07-8A'),
  photo('photo-4', 'Leo, my sweet Leo', 'C653795-R1-36-37'),
  photo('photo-5', 'Under the Expressway', 'C653795-R1-23-24'),
  photo('photo-6', 'Toronto Islands', 'C653795-R1-16-17'),
  photo('photo-7', 'Pizza! Pizza! Pizza!', 'C651689-R1-13-15'),
  photo('photo-8', 'DT Toronto', 'C651688-R1-25-26'),
  photo('photo-9', 'Lunenburg, Nova Scotia', 'C651085-R1-12-13'),
  photo('photo-10', 'A corner in Halifax', 'C651084-R2-02-3'),
  photo('photo-11', 'Another corner in Halifax', 'C492181-R2-25-25A'),
  photo('photo-12', 'Ezza and Kashfy', 'C459233-R1-02-0A'),
  photo('photo-13', 'Spider-Man Meme ofc', '9976d7d7-8d12-42aa-b0c5-266df5417508'),
  photo('photo-14', 'Love a good Fair', 'C459233-R3-19-17A'),
  photo('photo-15', "A must to go up Halifax's blue wave", 'C489517-R1-18-20'),
  photo('photo-16', 'I love you Toronto', 'C651688-R1-28-29'),
  photo('photo-17', "Ardmore's", 'C653795-R1-32-33'),
  photo('photo-18', 'Sweet, sweet Rameen', 'C904134-R1-18-19A'),
  photo('photo-19', 'Kaitlyn and I at her birthday. I look good here lol', 'C904134-R1-28-29A'),
  photo('photo-20', 'The Himalaya ride at the fair', 'C459233-R3-21-19A'),
  photo('photo-21', 'Taylor Swift night lol', 'C459233-R3-16-14A'),
  photo('photo-22', 'Sunset at a club overlooking the water, Halifax', 'C489517-R1-22-24'),
  photo('photo-23', 'Hello Kitty and friends', 'C653795-R1-08-9'),
  photo('photo-24', 'Coffee stop', 'C651085-R1-06-7'),
  photo('photo-25', 'Lunenburg, up the hill', 'C651085-R1-08-9'),
  photo('photo-26', 'Clarinet guy', 'C904134-R1-25-26A'),
  photo('photo-27', 'Candles at the altar', 'C904134-R1-10-11A'),
  photo('photo-28', 'Rameen outside brekkie', 'C904134-R1-17-18A'),
  photo('photo-29', 'Dinner with Jasmine', 'C904134-R1-20-21A'),
  photo('photo-30', 'Natalia on a night out', 'C904134-R1-29-30A'),
  photo('photo-31', 'Maeve, sweet Maeve', 'C904134-R1-31-32A'),
  photo('photo-32', 'Lauren and Jasmine', 'C904134-R1-22-23A'),
  photo('photo-33', "Kaitlyn's birthday party", 'C904134-R1-27-28A'),
  photo('photo-34', 'Ana! Blurry tho', 'C904134-R1-14-15A'),
  photo('photo-35', 'Me attempting to drive', 'C904134-R1-03-4A'),
  photo('photo-36', 'Natalia and I', 'C904134-R1-30-31A'),
  photo('photo-37', 'Cam on a night out!', 'C904134-R1-19-20A'),
  photo('photo-38', 'Ezza', 'C904134-R1-34-35A'),
  photo('photo-39', 'Leo', 'C904134-R1-01-2A'),
];
