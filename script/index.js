const createElements = (arr) => {
  const htmlElements = arr.map(el => `<span class="btn">${el}</span>`);
  return (htmlElements.join(" "));
}

function pronounceWord(word) {
  const utterance = new SpeechSynthesisUtterance(word);
  utterance.lang = "en-EN"; // English
  window.speechSynthesis.speak(utterance);
}

const manageSpinner = (status) => {
  if (status) {
    document.getElementById('spinner').classList.remove('hidden');
    document.getElementById('word-container').classList.add('hidden');
  }
  else {
    document.getElementById('spinner').classList.add('hidden');
    document.getElementById('word-container').classList.remove('hidden');
  }
}

const loadLessons = () => {
  fetch("https://openapi.programming-hero.com/api/levels/all")
    .then(res => res.json())
    .then(json => {
      displayLessons(json.data)
    })
};

const removeActive = () => {
  const lessonButtons = document.querySelectorAll('.lesson-btn');

  lessonButtons.forEach(btn => {
    btn.classList.remove('active');
  })
}

const loadLevelWord = (id) => {
  manageSpinner(true);

  url = `https://openapi.programming-hero.com/api/level/${id}`;
  fetch(url)
    .then(res => res.json())
    .then(data => {
      removeActive();
      const clickBtn = document.getElementById(`lesson-btn-${id}`);
      clickBtn.classList.add("active");
      displayLevelWord(data.data)
    })
}

const displayLevelWord = (words) => {
  const wordContainer = document.getElementById('word-container');
  wordContainer.innerHTML = "";

  if (words.length === 0) {
    wordContainer.innerHTML = `
      <div class="bg-sky-100 col-span-full text-center rounded-xl py-10 space-y-6 font-bangla">
      <img class="mx-auto" src="./assets/alert-error.png"/>
      <p class="text-xl font-medium text-gray-400">এই Lesson এ এখনো কোন Vocabulary যুক্ত করা হয়নি।</p>
      <h2 class="font-bold text-4xl">নেক্সট Lesson এ যান</h2>
    </div>
    `
    manageSpinner(false);
  }

  words.forEach(word => {
    const card = document.createElement('div');
    card.innerHTML = `
      <div class="bg-white py-10 px-5 text-center rounded-xl shadow-sm space-y-4">
      <h3 class="font-bold text-2xl">${word.word ? word.word : "শব্দ পাওয়া যায় নি"}</h3>
      <p class="font-semibold">Meaning /Pronounciation</p>
      <div class="text-2xl font-medium font-bangla">"${word.meaning ? word.meaning : "অর্থ পাওয়া যায় নি"} / ${word.pronunciation ? word.pronunciation : "Pronunciation পাওয়া যায় নি"}"</div>
      <div class="flex justify-between items-center">
        <button onclick="loadWordDetail(${word.id})" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80]"><i class="fa-solid fa-circle-info"></i></button>
        <button onclick="pronounceWord('${word.word}')" class="btn bg-[#1A91FF10] hover:bg-[#1A91FF80]"><i class="fa-solid fa-volume-high"></i></i></button>
      </div>
    </div>
    `

    wordContainer.appendChild(card);

    manageSpinner(false);
  })
}

const displayLessons = (lessons) => {
  // 1. get the container and empty
  const levelContainer = document.getElementById('level-container');
  levelContainer.innerHTML = "";

  // 2. get into every lessons
  for (let lesson of lessons) {

    //3. create element
    const btnDiv = document.createElement('div');
    btnDiv.innerHTML = `
      <button id="lesson-btn-${lesson.level_no}" onclick="loadLevelWord(${lesson.level_no})" class="lesson-btn btn btn-outline btn-primary"><i class="fa-solid fa-book-open"></i> Lesson - ${lesson.level_no}</button>
    `

    // 4. append into container
    levelContainer.appendChild(btnDiv);
  }
}

const loadWordDetail = async (id) => {
  const url = `https://openapi.programming-hero.com/api/word/${id}`;

  const res = await fetch(url);
  const details = await res.json();
  displayWordDetails(details.data);
}

const displayWordDetails = (word) => {
  // console.log(word);

  //   "word": "Brisk",
  // "meaning": "চটপটে / দ্রুত",
  // "pronunciation": "ব্রিস্ক",
  // "level": 3,
  // "sentence": "He took a brisk walk in the morning.",
  // "points": 3,
  // "partsOfSpeech": "adjective",
  // "synonyms": [
  // "quick",
  // "energetic"
  // ],
  // "id": 27

  const detailsBox = document.getElementById('details-container');
  detailsBox.innerHTML = `
    <div>
          <h3 class="text-2xl font-bold">${word.word} (<i class="fa-solid fa-microphone-lines"></i> :${word.pronunciation})</h3>
        </div>
        <div>
          <h3 class="font-bold">Meaning</h3>
          <p>${word.meaning}</p>
        </div>
        <div>
          <h3 class="font-bold">Example</h3>
          <p>${word.sentence}</p>
        </div>
        <div>
          <h3 class="font-bold">সমার্থক শব্দ গুলো</h3>
          
          <div>${createElements(word.synonyms)}</div>
        </div>
  `;
  word_modal.showModal();
}

loadLessons();

document.getElementById("btn-search").addEventListener('click', () => {
  removeActive();

  const input = document.getElementById('input-search');
  const searchValue = input.value.trim().toLowerCase();

  const url = "https://openapi.programming-hero.com/api/words/all";
  fetch(url)
    .then(res => res.json())
    .then(data => {
      const allWords = data.data;
      const filterWords = allWords.filter(word => word.word.toLowerCase().includes(searchValue));

      displayLevelWord(filterWords);
    })
})