
import { useEffect, useState } from 'react'
import coupleIllustration from './assets/couple-hearts.png'
import './App.css'

const featureItems = [
  { id: 'together', icon: '♡', title: 'Together Space', description: 'Share messages and moments with each other.' },
  { id: 'private', icon: '◉', title: 'Private Space', description: 'A personal conversation with Toto.' },
  { id: 'likeables', icon: '♡', title: 'Likeables', description: 'Discover preferences shared with permission.' },
  { id: 'memory', icon: '✧', title: 'Memory', description: 'Revisit meaningful moments.' },
  { id: 'calendar', icon: '▦', title: 'Calendar', description: 'Keep track of special days.' },
  { id: 'record', icon: '♫', title: 'Record', description: 'Explore the voice recording concept.' }
]

const descriptions = {
  likeables: 'Learn about preferences that your partner has chosen to share. Private information is not shared automatically.',
  memory: 'Revisit meaningful conversations and memories that have been approved to save.',
  calendar: 'Keep track of birthdays, anniversaries and other special days.',
  record: 'Explore the idea of recording your own voice for a future personalised experience. Recording is not implemented in this prototype.'
}

const moreItems = ['Profile', 'Favorites', 'Bin', 'Settings', 'Help', 'Feedback', 'About']

const explanations = {
  profile: 'Your profile contains your name, role and chosen language. Tap Toto if you want to hear or change these details.',
  favorites: 'Favorites is where meaningful moments you choose to keep can be found.',
  bin: 'The Bin is where deleted sample items would appear. You can review them before permanent deletion in a future version.',
  settings: 'Settings is where you can adjust language and voice preferences.',
  help: 'Choose a space and speak to Toto. The pencil button is a secondary text option.',
  feedback: 'Your feedback helps improve the Together experience. Feedback submission is represented in this prototype.',
  about: 'Together is a voice-first communication companion concept. Toto helps people express themselves and connect.'
}

function getSpeechRecognition() {
  return window.SpeechRecognition || window.webkitSpeechRecognition
}

function speak(text, language = 'en-IN') {
  if (!('speechSynthesis' in window)) return false

  const voices = window.speechSynthesis.getVoices()

  const matchingVoice = voices.find(voice =>
    voice.lang.toLowerCase().startsWith(language.toLowerCase())
  )

  if (language === 'ta-IN' && !matchingVoice) {
    return false
  }

  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = language
  utterance.rate = 0.9
  utterance.pitch = 1

  if (matchingVoice) utterance.voice = matchingVoice

  window.speechSynthesis.speak(utterance)
  return true
}

function listenOnce(language, onResult, onError) {
  const Recognition = getSpeechRecognition()

  if (!Recognition) {
    onError('Voice input is not supported in this browser. Please use the Text option.')
    return
  }

  const recognition = new Recognition()
  recognition.lang = language
  recognition.interimResults = false
  recognition.maxAlternatives = 1

  recognition.onresult = event => {
    const transcript = event.results[0][0].transcript
    onResult(transcript)
  }

  recognition.onerror = event => {
    const messages = {
      'not-allowed': 'Microphone permission was not allowed. Check your browser permissions.',
      'no-speech': 'No speech was detected. Please try speaking again.',
      'network': 'Speech recognition needs a working connection. Please try again or use Text.',
      'audio-capture': 'No microphone was detected.',
      'service-not-allowed': 'Speech recognition is unavailable in this browser.'
    }

    onError(messages[event.error] || 'Voice input is temporarily unavailable. Please try again or use Text.')
  }

  recognition.onend = () => {}
  recognition.start()
}

function Logo() {
  return (
    <div className="brand">
      <span className="brand-icon">♡</span>
      <span>Together<span className="brand-dot">.</span></span>
    </div>
  )
}

function TotoCharacter({ onClick, large = false }) {
  return (
    <button
      type="button"
      className={`toto-character ${large ? 'toto-large' : ''}`}
      onClick={onClick}
      aria-label="Talk to Toto"
      title="Talk to Toto"
    >
      <span className="toto-wave toto-wave-left">)))</span>
      <span className="toto-face">
        <span className="toto-eyes"><i /><i /></span>
        <span className="toto-heart">♥</span>
        <span className="toto-smile">⌣</span>
      </span>
      <span className="toto-wave toto-wave-right">(((</span>
    </button>
  )
}

function TypingShortcut({ onClick }) {
  return (
    <button
      type="button"
      className="typing-shortcut"
      onClick={onClick}
      aria-label="Text"
      title="Text"
    >
      <span>✎</span>
      <small>Text</small>
    </button>
  )
}

function ScreenHeader({ title, onBack }) {
  return (
    <header className="screen-header">
      <button className="back-button" onClick={onBack}>← Back</button>
      <h2>{title}</h2>
      <Logo />
    </header>
  )
}

function App() {
  const [screen, setScreen] = useState('home')
  const [welcomeOpened, setWelcomeOpened] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)

  const [name, setName] = useState('')
  const [role, setRole] = useState('')
  const [language, setLanguage] = useState('en-IN')

  const [moreOpen, setMoreOpen] = useState(false)
  const [typingOpen, setTypingOpen] = useState(false)
  const [typingText, setTypingText] = useState('')
  const [typingMessages, setTypingMessages] = useState([])

  const [status, setStatus] = useState('')
  const [inviteDone, setInviteDone] = useState(false)

  const [messages, setMessages] = useState([])
  const [privateMessages, setPrivateMessages] = useState([])
  const [incomingHeart, setIncomingHeart] = useState(null)
  const [hearts, setHearts] = useState(0)
  const [privatePaused, setPrivatePaused] = useState(false)

  const [likeableChoice, setLikeableChoice] = useState('')
  const [sharedPreference, setSharedPreference] = useState('')
  const [savedPreferences, setSavedPreferences] = useState([])
  const [question, setQuestion] = useState('')
  const [permissionPending, setPermissionPending] = useState(false)

  const [savedMemories, setSavedMemories] = useState([
    'A little reminder to make time for each other.'
  ])

  const [calendarMonth, setCalendarMonth] = useState(new Date().getMonth())
  const [calendarYear, setCalendarYear] = useState(new Date().getFullYear())
  const [calendarDay, setCalendarDay] = useState('')
  const [specialDates, setSpecialDates] = useState([])

  const [favorites, setFavorites] = useState([])
  const [deletedItems, setDeletedItems] = useState([])

  const isTamil = language === 'ta-IN'
  const say = text => speak(text, language)

  useEffect(() => {
    if (!('speechSynthesis' in window)) return

    window.speechSynthesis.getVoices()

    const loadVoices = () => window.speechSynthesis.getVoices()

    window.speechSynthesis.addEventListener('voiceschanged', loadVoices)

    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices)
    }
  }, [])

  function toggleFavorite(item) {
    const alreadySaved = favorites.includes(item)

    setFavorites(previous =>
      alreadySaved
        ? previous.filter(favorite => favorite !== item)
        : [...previous, item]
    )

    say(alreadySaved ? 'Removed from favorites.' : 'Added to favorites.')
  }
  function removeFavoriteToBin(item) {
  setFavorites(previous =>
    previous.filter(favorite => favorite !== item)
  )

  setDeletedItems(previous => [...previous, item])

  say('Moved to Bin.')
}
function removeFavoriteToBin(item) {
  setFavorites(previous => previous.filter(favorite => favorite !== item));

  setDeletedItems(previous =>
    previous.includes(item) ? previous : [...previous, item]
  );

  say('Moved to Bin.');
}

function restoreFromBin(item) {
  setDeletedItems(previous => previous.filter(deleted => deleted !== item));

  setFavorites(previous =>
    previous.includes(item) ? previous : [...previous, item]
  );

  say('Restored to Favorites.');
}
  function startListening(onResult) {
    setStatus('Listening…')

    listenOnce(
      language,
      transcript => {
        setStatus('')
        onResult(transcript)
      },
      message => setStatus(message)
    )
  }

  function goHome() {
    setScreen('home')
    setMoreOpen(false)
    setTypingOpen(false)
    setStatus('')
  }

  function openFeature(id) {
    setScreen(id)
    setMoreOpen(false)
    setStatus('')

    const item = featureItems.find(feature => feature.id === id)
    if (item) say(item.title)
  }

  function welcomeTap() {
    if (welcomeOpened) return

    setWelcomeOpened(true)

    const played = say(
      isTamil
        ? 'Together ku varaverkirom. Ungal ovvoru kuralum mukkiyam.'
        : 'Welcome to Together. A voice helps you connect.'
    )

    if (!played) {
      setStatus('Tamil speech is not available on this device yet.')
    }
  }

  function beginOnboarding() {
    setWelcomeOpened(true)
    setScreen('onboarding')
    setOnboardingStep(1)
    setStatus('')

    say(isTamil ? 'பெயர்' : 'Name')
  }

  function nextOnboardingStep() {
    if (onboardingStep === 1 && !name.trim()) {
      setStatus('Please say or enter your name.')
      return
    }

    if (onboardingStep === 2 && !role) {
      setStatus('Please choose your role.')
      return
    }

    setStatus('')

    const next = onboardingStep + 1
    setOnboardingStep(next)

    if (next === 2) say(isTamil ? 'கணவரா அல்லது மனைவியா?' : 'Husband or wife?')
    if (next === 3) say(isTamil ? 'கணக்கு' : 'Account')
    if (next === 4) say(isTamil ? 'மொழி' : 'Language')

    if (next === 5) {
      setScreen('home')
      say(isTamil ? 'Together ku varaverkirom' : 'Welcome to Together')
    }
  }

  function chooseLanguage(value) {
    setLanguage(value)

    const played = speak(
      value === 'ta-IN' ? 'தமிழ்' : 'English',
      value
    )

    if (value === 'ta-IN' && !played) {
      setStatus('A Tamil speech voice is not available on this device. You can still select Tamil and continue.')
    } else {
      setStatus('')
    }
  }

  function finishInvite() {
    setInviteDone(true)
    setStatus('')
    say(isTamil
      ? 'உங்கள் Together Space தயாராக உள்ளது.'
      : 'Your Together Space is ready for this prototype.'
    )
  }

  function sendTogetherMessage(text) {
    if (!text.trim()) return

    const cleanText = text.trim()

    setMessages(previous => [
      ...previous,
      { id: Date.now(), from: 'you', text: cleanText }
    ])

    setIncomingHeart(null)
    setStatus('')

    setTimeout(() => {
      setIncomingHeart({
        id: Date.now() + 1,
        text: isTamil ? 'வணக்கம்! எப்படி இருக்கிறீர்கள்?' : 'Hi, how are you?'
      })
    }, 900)
  }

  function receiveHeart() {
    if (!incomingHeart) return

    const received = incomingHeart

    setMessages(previous => [
      ...previous,
      { id: received.id, from: 'partner', text: received.text }
    ])

    setHearts(previous => Math.min(previous + 1, 200))
    setIncomingHeart(null)
    say(received.text)
  }

  function replayLastPartnerMessage() {
    const lastMessage = [...messages].reverse().find(message => message.from === 'partner')

    if (lastMessage) {
      say(lastMessage.text)
    } else {
      say(isTamil ? 'இன்னும் பதில் வரவில்லை.' : 'There is no received message to replay yet.')
    }
  }

  function sendPrivateMessage(text) {
    if (!text.trim()) return

    const cleanText = text.trim()

    setPrivateMessages(previous => [
      ...previous,
      { from: 'you', text: cleanText }
    ])

    setStatus('')

    const lower = cleanText.toLowerCase()

    let reply

    if (isTamil) {
      reply = 'நான் கேட்கிறேன். இன்னும் சொல்ல விரும்புகிறீர்களா?'
    } else if (lower.includes('hi') || lower.includes('hello')) {
      reply = 'Hi! How are you feeling today?'
    } else if (lower.includes('sad') || lower.includes('upset')) {
      reply = 'I am listening. Would you like to tell me what happened?'
    } else if (lower.includes('happy')) {
      reply = 'That is lovely to hear. What made you happy today?'
    } else {
      reply = 'I am listening. Would you like to tell me more?'
    }

    setTimeout(() => {
      if (privatePaused) return

      setPrivateMessages(previous => [
        ...previous,
        { from: 'toto', text: reply }
      ])

      say(reply)
    }, 650)
  }

  function replayPrivateConversation() {
    const lastReply = [...privateMessages].reverse().find(message => message.from === 'toto')

    if (lastReply) {
      say(lastReply.text)
    } else {
      say(isTamil ? 'வணக்கம்! எப்படி உணர்கிறீர்கள்?' : 'Hi! How are you feeling today?')
    }
  }

  function openTyping() {
    setTypingOpen(true)
    say('Text')
  }

  function sendTypingMessage() {
    if (!typingText.trim()) return

    const message = typingText.trim()

    setTypingMessages(previous => [
      ...previous,
      `You: ${message}`
    ])

    setTypingText('')

    setTimeout(() => {
      const reply = isTamil
        ? 'வணக்கம்! எப்படி இருக்கிறீர்கள்?'
        : 'Hi, how are you?'

      setTypingMessages(previous => [
        ...previous,
        `Toto: ${reply}`
      ])

      say(reply)
    }, 500)
  }

  function menuAction(item) {
    const id = item.toLowerCase()

    setMoreOpen(false)
    setScreen(id)
    setStatus('')
  }

  function explainMorePage() {
    const explanation = explanations[screen]

    if (screen === 'profile') {
      say(`${name || 'Your name'}, ${role || 'your role'}, ${isTamil ? 'Tamil' : 'English'}. Would you like to change anything?`)
    } else {
      say(explanation || 'Welcome to Together.')
    }
  }

  function startLikeableQuestion() {
    setLikeableChoice('know')
    say(isTamil ? 'நீங்கள் என்ன தெரிந்துகொள்ள விரும்புகிறீர்கள்?' : 'What would you like to know?')
  }

  function startLikeableSharing() {
    setLikeableChoice('share')
    say(isTamil ? 'உங்களுக்கு பிடித்த உணவு என்ன?' : 'What is your favourite food?')
  }

  function askLikeableQuestion() {
    startListening(transcript => {
      setQuestion(transcript)

      const matching = savedPreferences.find(item =>
        transcript.toLowerCase().includes(item.question.toLowerCase())
      )

      if (matching) {
        say(`Your partner shared this preference: ${matching.answer}`)
      } else {
        setPermissionPending(true)
        say(isTamil
          ? 'உங்கள் கேள்வியை Together Space இல் பகிரலாமா?'
          : 'Can I share your question to Together Space?'
        )
      }
    })
  }

  function answerPermission() {
    startListening(transcript => {
      const answer = transcript.toLowerCase()

      if (
        answer.includes('yes') ||
        answer.includes('okay') ||
        answer.includes('ஆம்') ||
        answer.includes('சரி')
      ) {
        setPermissionPending(false)
        say(isTamil
          ? 'உங்கள் கேள்வி Together Space க்கு அனுப்பப்பட்டது.'
          : 'Your question is ready to share in Together Space.'
        )

        setMessages(previous => [
          ...previous,
          { id: Date.now(), from: 'you', text: question || 'A question about a shared preference' }
        ])
      } else {
        setPermissionPending(false)
        say(isTamil ? 'சரி. பகிரப்படவில்லை.' : 'Okay. Your question was not shared.')
      }
    })
  }

  function savePreferenceByVoice() {
    say(isTamil ? 'உங்கள் விருப்பத்தை சொல்லுங்கள்.' : 'Please tell me your preference.')

    startListening(transcript => {
      const newPreference = {
        question: 'Favourite food',
        answer: transcript
      }

      setSavedPreferences(previous => [
        ...previous.filter(item => item.question !== newPreference.question),
        newPreference
      ])

      setSharedPreference(transcript)
      say(isTamil ? 'உங்கள் விருப்பம் சேமிக்கப்பட்டது.' : 'Your preference has been saved in this prototype.')
    })
  }

  function changeMonth(direction) {
    const date = new Date(calendarYear, calendarMonth + direction, 1)
    setCalendarMonth(date.getMonth())
    setCalendarYear(date.getFullYear())
  }

  function saveSpecialDate() {
    if (!calendarDay) {
      setStatus('Choose a date first.')
      return
    }

    setSpecialDates(previous => [
      ...previous.filter(item => item.date !== calendarDay),
      { date: calendarDay, title: 'Special day' }
    ])

    setStatus('Your sample special date has been saved.')
    say('Your special date has been saved.')
  }
  function startCalendarVoiceEntry() {
  say(
    isTamil
      ? 'தேதியையும் நிகழ்வையும் சொல்லுங்கள். உதாரணமாக, December 5 birthday.'
      : 'Tell me the date and occasion, for example, December 5 birthday.'
  )

  startListening(transcript => {
    const spoken = transcript
      .toLowerCase()
      .replace(/(\d+)(st|nd|rd|th)/g, '$1')

    let title = 'Special day'

    if (spoken.includes('birthday') || spoken.includes('birth day')) {
      title = 'Birthday'
    } else if (spoken.includes('anniversary')) {
      title = 'Anniversary'
    }

    const dateText = spoken
      .replace(/\b(birthday|birth day|anniversary)\b/g, ' ')
      .replace(/\b(my|our|on|the|is|of)\b/g, ' ')
      .replace(/[,.]/g, ' ')
      .trim()

    const parsedDate = new Date(dateText)

    if (Number.isNaN(parsedDate.getTime())) {
      setStatus('I could not recognise that date. Please try again.')
      say('Sorry, I could not recognise the date. Please try again.')
      return
    }

    const date =
      `${parsedDate.getFullYear()}-` +
      `${String(parsedDate.getMonth() + 1).padStart(2, '0')}-` +
      `${String(parsedDate.getDate()).padStart(2, '0')}`

    setCalendarDay(date)
    setCalendarMonth(parsedDate.getMonth())
    setCalendarYear(parsedDate.getFullYear())

    setSpecialDates(previous => [
      ...previous.filter(item => item.date !== date),
      { date, title }
    ])

    setStatus(`${title} saved in your calendar.`)
    say(
      isTamil
        ? 'உங்கள் தேதி காலண்டரில் சேமிக்கப்பட்டது.'
        : `${title} saved in your calendar.`
    )
  })
}

  function renderHome() {
    return (
      <>
        <nav className="navbar">
          <Logo />
        </nav>

        <section className="hero">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            SPEAK. CONNECT. COMMUNICATE.
          </div>

          <h1>A little space for two.</h1>

          <p className="subtitle">
            A place where every voice matters and every feeling deserves to be heard.
          </p>

          <div className="illustration">
            <img src={coupleIllustration} alt="Together illustration" />
          </div>
        </section>

        <section className="home-welcome">
          <p className="section-label">WELCOME {name ? name.toUpperCase() : 'TOGETHER'}</p>
          <h2>Welcome to Together.</h2>
          <p>A voice helps you connect.</p>
        </section>

        <section className="features-section">
          <div className="features-heading">
            <div>
              <p className="section-label">YOUR SPACES</p>
              <h2 className="pink-heading">Where would you like to go?</h2>
            </div>
          </div>

          <div className="feature-grid">
            {featureItems.map(item => (
              <button
                key={item.id}
                className={`feature-card ${item.id === 'together' ? 'together-card' : ''} ${item.id === 'record' ? 'locked-card' : ''}`}
                onClick={() => openFeature(item.id)}
              >
                <span className="feature-icon">{item.icon}</span>
                <strong>{item.title}</strong>
                <small>{item.description}</small>
                {item.id === 'record' && <span className="lock-label">🔒 FUTURE FEATURE</span>}
              </button>
            ))}
          </div>

          <div className="toto-home">
            <TotoCharacter onClick={() => say(
              isTamil
                ? 'நீங்கள் எங்கு செல்ல விரும்புகிறீர்கள்? மேலே உள்ள விருப்பங்களில் ஒன்றைத் தேர்ந்தெடுங்கள். நான் வழிகாட்டுகிறேன்.'
                : "Where would you like to go? Click any of the options above, I'll guide you."
            )} />
            <p>Hi! I'm Toto. Tap me and I'll guide you.</p>
          </div>
        </section>
      </>
    )
  }

  function renderOnboarding() {
    return (
      <main className="onboarding-screen">
        <Logo />

        <div className="onboarding-card">
          <TotoCharacter onClick={() => say(
            onboardingStep === 1 ? 'Name' :
            onboardingStep === 2 ? 'Husband or wife?' :
            onboardingStep === 3 ? 'Account' : 'Language'
          )} />

          {onboardingStep === 1 && (
            <>
              <h1 className="onboarding-title">What's your name?</h1>
              <p>Toto will use your name when talking with you.</p>

              <div className="voice-input-row">
                <input
                  value={name}
                  onChange={event => setName(event.target.value)}
                  placeholder="Your name"
                />
                <button onClick={() => startListening(setName)} aria-label="Speak your name">🎙</button>
                <button onClick={nextOnboardingStep}>→</button>
              </div>
            </>
          )}

          {onboardingStep === 2 && (
  <>
    <h1 className="onboarding-title">Husband or wife?</h1>
    <p>Choose your role for this prototype profile.</p>

    <div className="choice-row">
      <button
        className={role === 'Husband' ? 'selected' : ''}
        onClick={() => {
          setRole('Husband')
          say('Husband')
        }}
      >
        Husband
      </button>

      <button
        className={role === 'Wife' ? 'selected' : ''}
        onClick={() => {
          setRole('Wife')
          say('Wife')
        }}
      >
        Wife
      </button>
    </div>

    <button className="primary-button" onClick={nextOnboardingStep}>
      Next →
    </button>
  </>
)}

          {onboardingStep === 3 && (
            <>
              <h1 className="onboarding-title">Create your account</h1>
              <p>These are demonstration options. No real account or personal information is submitted.</p>

              <div className="account-options">
                <button onClick={() => say('Phone number account option')}>Phone number</button>
                <button onClick={() => say('Email account option')}>Email</button>
                <button onClick={() => say('Create account option')}>Create account</button>
              </div>

              <button className="primary-button" onClick={nextOnboardingStep}>
                Prototype — Continue
              </button>
              <p className="prototype-note">Prototype mode does not create an account.</p>
            </>
          )}

          {onboardingStep === 4 && (
            <>
              <h1 className="onboarding-title">Language</h1>
              <p>Choose the language Toto will use.</p>

              <div className="choice-row">
                <button
                  className={language === 'ta-IN' ? 'selected' : ''}
                  onClick={() => chooseLanguage('ta-IN')}
                >
                  தமிழ்
                </button>

                <button
                  className={language === 'en-IN' ? 'selected' : ''}
                  onClick={() => chooseLanguage('en-IN')}
                >
                  English
                </button>
              </div>

              <p className="prototype-note">Select your language, then tap Next.</p>
              <button className="primary-button" onClick={nextOnboardingStep}>Next →</button>
            </>
          )}

          {status && <p className="status-message">{status}</p>}
        </div>
      </main>
    )
  }

  function renderTogether() {
    return (
      <main className="voice-screen">
        <ScreenHeader title="Together Space" onBack={goHome} />

        {!inviteDone ? (
          <section className="content-card invite-card">
            <TotoCharacter onClick={() => say('Invite your partner to begin Together Space.')} />
            <h1>Invite your partner</h1>
            <p>Connect with your partner to share messages in Together Space.</p>

            <div className="account-options">
              <button onClick={() => say('Phone invitation option')}>Phone number</button>
              <button onClick={() => say('Email invitation option')}>Email</button>
              <button onClick={() => say('Together account invitation option')}>Together account</button>
            </div>

            <button className="primary-button" onClick={finishInvite}>
              Demo invite — Continue
            </button>
            <p className="prototype-note">Demo only. No invitation is sent.</p>
          </section>
        ) : (
          <section className="voice-content">
            <p className="bubble-label">YOUR SHARED SPACE</p>

            <div className="heart-bubble">
              <div className="bubble-glow" />
              <span className="floating-heart heart-one">♥</span>
              <span className="floating-heart heart-two">♥</span>
              <span className="floating-heart heart-three">♥</span>
              <span className="floating-heart heart-four">♥</span>
              <span className="floating-heart heart-five">♥</span>
              <span className="floating-heart heart-six">♥</span>
              {messages.length > 0 && <span className="floating-heart heart-seven">♥</span>}
            </div>

            <p className="heart-count">♡ {hearts} / 200 hearts received</p>

            <div className="chat-messages">
              {messages.map(message => (
                <div
                  key={message.id}
                  className={`message ${message.from === 'you' ? 'my-message' : 'partner-message'}`}
                >
                  <small>{message.from === 'you' ? 'You' : 'Partner · Demo reply'}</small>
                  <p>{message.text}</p>
                </div>
              ))}
            </div>

            {incomingHeart && (
              <button className="incoming-heart" onClick={receiveHeart}>
                ♥
                <span>Tap to receive demo reply</span>
              </button>
            )}

            <div className="voice-action-row">
              <button
                className="record-button"
                onClick={() => startListening(sendTogetherMessage)}
                aria-label="Speak a message"
              >
                🎙
              </button>

              <button className="secondary-button" onClick={() => sendTogetherMessage('Hi')}>
                Preview a message
              </button>
            </div>

            <button className="secondary-button replay-button" onClick={replayLastPartnerMessage}>
              ↻ Replay received message
            </button>

            <p className="prototype-note">
              Your spoken message is recognised by the browser. Partner replies are simulated for this prototype.
            </p>
          </section>
        )}
      </main>
    )
  }

  function renderPrivate() {
    return (
      <main className="private-screen">
        <ScreenHeader title="Private Space" onBack={goHome} />

        <section className="private-content">
          <TotoCharacter large onClick={() => say('I am here to listen. You can speak whenever you are ready.')} />

          <h2>Your private conversation</h2>
          <p>This space is for your conversation with Toto. It is not shared with your partner in this prototype.</p>

          <div className={`private-bubble ${privatePaused ? 'paused' : ''}`}>
            <span className="bubble-glow" />
            <span className="private-bubble-heart">♥</span>
            <span className="private-wave">)))</span>
            <span className="private-wave private-wave-right">(((</span>
          </div>

          <button
            className="secondary-button"
            onClick={() => setPrivatePaused(previous => !previous)}
          >
            {privatePaused ? '▶ Continue conversation' : 'Ⅱ Pause conversation'}
          </button>

          <div className="private-conversation">
            {privateMessages.length === 0 && <p>Start by speaking to Toto.</p>}

            {privateMessages.map((message, index) => (
              <div key={index} className={`private-message ${message.from}`}>
                <strong>{message.from === 'you' ? 'You' : 'Toto'}</strong>
                <p>{message.text}</p>
              </div>
            ))}
          </div>

          <button
            className="record-button"
            onClick={() => startListening(sendPrivateMessage)}
            aria-label="Speak to Toto"
          >
            🎙
          </button>

          <p className="record-label">Tap to speak to Toto</p>

          <button className="secondary-button" onClick={replayPrivateConversation}>
            ↻ Replay Toto
          </button>

          {status && <p className="status-message">{status}</p>}

          <p className="prototype-note">
            Toto's replies are scripted demonstrations, not live AI responses.
          </p>
        </section>
      </main>
    )
  }

  function renderLikeables() {
    return (
      <>
        <h3>What would you like to do?</h3>

        <div className="choice-column">
          <button onClick={startLikeableQuestion}>What would you like to know?</button>
          <button onClick={startLikeableSharing}>What would you like to share?</button>
        </div>

        {likeableChoice === 'know' && (
          <div className="demo-panel">
            <p>Ask your question using your voice.</p>

            <button className="record-button" onClick={askLikeableQuestion}>🎙</button>

            {question && <p>Your question: {question}</p>}

            {permissionPending && (
              <>
                <p>Can I share your question to Together Space?</p>
                <button className="primary-button" onClick={answerPermission}>
                  🎙 Answer yes or no
                </button>
                <p className="prototype-note">Your answer is required before sharing.</p>
              </>
            )}
          </div>
        )}

        {likeableChoice === 'share' && (
          <div className="demo-panel">
            <p>Toto will ask you about your preferences. Speak your answer.</p>

            <button className="record-button" onClick={savePreferenceByVoice}>🎙</button>

            {sharedPreference && <p>Your answer: {sharedPreference}</p>}

            <button className="secondary-button" onClick={savePreferenceByVoice}>
              Update my preference
            </button>

            {savedPreferences.map((item, index) => (
              <p key={index}>♡ {item.question}: {item.answer}</p>
            ))}
          </div>
        )}
      </>
    )
  }

  function renderCalendar() {
    const firstDay = new Date(calendarYear, calendarMonth, 1).getDay()
    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate()
    const monthName = new Date(calendarYear, calendarMonth).toLocaleString('en', { month: 'long' })

    const cells = [
      ...Array(firstDay).fill(null),
      ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
    ]

    return (
      <div className="demo-panel calendar-panel">
        <div className="calendar-heading">
          <button onClick={() => changeMonth(-1)}>‹</button>
          <strong>{monthName} {calendarYear}</strong>
          <button onClick={() => changeMonth(1)}>›</button>
        </div>

        <div className="calendar-grid">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <strong key={day}>{day}</strong>
          ))}

          {cells.map((day, index) => (
            <button
              key={index}
              disabled={!day}
              className={`${day && calendarDay === `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}` ? 'selected' : ''} ${day && specialDates.some(item => item.date === `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`) ? 'special-day' : ''}`}
              onClick={() => {
                if (day) {
                  setCalendarDay(`${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`)
                }
              }}
            >
              {day || ''}
            </button>
          ))}
        </div>
<button
  className="secondary-button"
  onClick={startCalendarVoiceEntry}
>
  🎙 Tell Toto a date
</button>
        <label>Selected special date</label>
        <input type="date" value={calendarDay} onChange={event => setCalendarDay(event.target.value)} />

        <button className="primary-button" onClick={saveSpecialDate}>Save special date</button>

        {specialDates.map((item, index) => {
          const daysLeft = Math.ceil((new Date(`${item.date}T00:00:00`) - new Date(new Date().toDateString())) / 86400000)

          return (
            <p key={index}>
              ♡ {item.title}: {item.date}
              {daysLeft >= 0 ? ` · ${daysLeft} days to go` : ' · Date has passed'}
            </p>
          )
        })}

        <p className="prototype-note">Sample calendar only. No reminders are sent.</p>
      </div>
    )
  }

  function renderFeature() {
    const item = featureItems.find(feature => feature.id === screen)
    if (!item) return null

    return (
      <main className="feature-screen">
        <ScreenHeader title={item.title} onBack={goHome} />

        <section className="content-card">
          <TotoCharacter onClick={() => {
            if (screen === 'likeables') say('What would you like to know? Or what would you like to share?')
            else say(descriptions[screen] || item.description)
          }} />

          <p>{descriptions[screen] || item.description}</p>

          {screen === 'likeables' && renderLikeables()}

          {screen === 'memory' && (
            <div className="demo-panel">
              <p>Sample approved memory:</p>

              {savedMemories.map((memory, index) => (
                <div className="saved-item" key={index}>
                  <p>♡ {memory}</p>
                  <button onClick={() => toggleFavorite(memory)}>
                    {favorites.includes(memory) ? '♥ Remove from Favorites' : '♡ Add to Favorites'}
                  </button>
                </div>
              ))}

              <button
                className="primary-button"
                onClick={() => setSavedMemories(previous => [
                  ...previous,
                  'A special moment shared together.'
                ])}
              >
                Add sample memory
              </button>
            </div>
          )}

          {screen === 'calendar' && renderCalendar()}

          {screen === 'record' && (
            <div className="demo-panel">
              <p>🔒 Voice recording is a future feature concept.</p>
              <p>
                Recording your own voice and using it for personalised conversations would require clear consent,
                secure storage and a way to withdraw permission.
              </p>
              <button className="secondary-button" onClick={() => say('Voice recording is planned for a future version.')}>
                Hear Toto explain
              </button>
              <p className="prototype-note">Voice recording and voice cloning are not available in this prototype.</p>
            </div>
          )}
        </section>
      </main>
    )
  }

  function renderMorePage() {
    const title = screen.charAt(0).toUpperCase() + screen.slice(1)

    return (
      <main className="feature-screen">
        <ScreenHeader title={title} onBack={goHome} />

        <section className="content-card">
          <TotoCharacter onClick={explainMorePage} />

          {screen === 'profile' ? (
            <div className="demo-panel">
              <p><strong>Name:</strong> {name || 'Not set'}</p>
              <p><strong>Role:</strong> {role || 'Not set'}</p>
              <p><strong>Language:</strong> {isTamil ? 'Tamil' : 'English'}</p>

              <button className="secondary-button" onClick={() => {
                setScreen('onboarding')
                setOnboardingStep(1)
                say('Name')
              }}>
                Change profile details
              </button>
            </div>
         ) : screen === 'favorites' ? (
  <div className="demo-panel">
    {favorites.length === 0
      ? <p>Your saved favourite moments will appear here.</p>
      : favorites.map((item, index) => (
        <div className="saved-item" key={index}>
          <p>♡ {item}</p>
          <button onClick={() => removeFavoriteToBin(item)}>
            Move to Bin
          </button>
        </div>
      ))
    }
  </div>
         ) : screen === 'bin' ? (
  <div className="demo-panel">
    {deletedItems.length === 0 ? (
      <p>Your Bin is empty.</p>
    ) : (
      deletedItems.map((item, index) => (
        <div className="saved-item" key={`${item}-${index}`}>
          <p>♡ {item}</p>
         <button onClick={() => restoreFromBin(item)}>
  Retrieve
</button>
        </div>
      ))
    )}
  </div>
          ) : (
            <p>{explanations[screen] || 'This is a prototype screen.'}</p>
          )}
        </section>
      </main>
    )
  }

  function renderTyping() {
    return (
      <div className="typing-panel">
        <div className="typing-panel-header">
          <h2>Text</h2>
          <button onClick={() => setTypingOpen(false)}>×</button>
        </div>

        <div className="typing-messages">
          {typingMessages.map((message, index) => (
            <div className="typing-message" key={index}>{message}</div>
          ))}
        </div>

        <div className="typing-input-area">
          <input
            value={typingText}
            onChange={event => setTypingText(event.target.value)}
            onKeyDown={event => event.key === 'Enter' && sendTypingMessage()}
            placeholder="Type a message"
          />
          <button onClick={sendTypingMessage}>Send</button>
        </div>
      </div>
    )
  }

  return (
    <div className="app">
      {screen === 'onboarding' && renderOnboarding()}
      {screen === 'home' && renderHome()}
      {screen === 'together' && renderTogether()}
      {screen === 'private' && renderPrivate()}

      {featureItems.some(item =>
        item.id === screen && !['together', 'private'].includes(screen)
      ) && renderFeature()}

      {moreItems.some(item => item.toLowerCase() === screen) && renderMorePage()}

      {screen === 'home' && (
        <footer className="home-footer">
          <span>Made for meaningful conversations</span>
          <span>♡ Together</span>
        </footer>
      )}

      {screen !== 'onboarding' && (
        <nav className="bottom-nav">
  <button
    className={screen === 'home' ? 'active' : ''}
    onClick={goHome}
  >
    <span>⌂</span>Home
  </button>

  <TypingShortcut onClick={openTyping} />

  <button
    className={moreOpen ? 'active' : ''}
    onClick={() => setMoreOpen(previous => !previous)}
  >
    <span>☰</span>More
  </button>
</nav>
      )}

      {moreOpen && (
        <div className="more-menu">
          <h3>More</h3>

          {moreItems.map(item => (
            <button key={item} onClick={() => menuAction(item)}>
              {item}<span>›</span>
            </button>
          ))}
        </div>
      )}

      {typingOpen && renderTyping()}

      {status && screen !== 'onboarding' && (
        <div className="global-status">{status}</div>
      )}

      {screen === 'home' && onboardingStep === 0 && (
        <div className="welcome-overlay">
          <div className="falling-hearts">
            {Array.from({ length: 15 }, (_, index) => (
              <span key={index} style={{ '--i': index }}>♥</span>
            ))}
          </div>

          <div className="welcome-card" onClick={welcomeTap}>
            <div className="welcome-heart">♡</div>
            <p className="welcome-small">A PLACE FOR TWO</p>
            <h2>Welcome to Together</h2>
            <p>A voice helps you connect.</p>

            <button
              className="welcome-button"
              onClick={event => {
                event.stopPropagation()
                if (!welcomeOpened) welcomeTap()
                beginOnboarding()
              }}
            >
              Let's begin <span>→</span>
            </button>

            {!welcomeOpened && (
              <small className="tap-hint">Tap this welcome card to hear Toto</small>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
