import Header from "../../components/Header";
import MobileMenu from "../../components/MobileMenu";
import Footer from "../../components/Footer";
import ClientInteractions from "../../components/ClientInteractions";
import "../../styles/privacy.css";

export const metadata = {
  title: "Privacy Policy — CICO",
  description: "Informativa sul trattamento dei dati personali di cicostudio.it.",
};

const dataCategories = [
  {
    "title": "Dati di utilizzo",
    "what": "Informazioni su come gli utenti interagiscono con il nostro sito web o applicazione, incluse pagine visitate, tempo trascorso, percorsi di clic e dettagli del browser.",
    "purpose": "Analizzare il comportamento degli utenti, ottimizzare le prestazioni e migliorare l’esperienza d’uso.",
    "retention": "30 giorni"
  },
  {
    "title": "Informazioni di identificazione personale",
    "what": "Nome e cognome, Indirizzo email, Numero di cellulare",
    "purpose": "Gestire gli account utente, garantire l’accesso sicuro e fornire contenuti personalizzati.",
    "retention": "30 giorni"
  },
  {
    "title": "Informazioni di contatto",
    "what": "Indirizzo di lavoro, Indirizzo postale",
    "purpose": "Garantire la corretta erogazione del servizio e supportare le comunicazioni relative all’account.",
    "retention": "120 giorni"
  },
  {
    "title": "Dati demografici",
    "what": "Genere, Fascia di età, Titolo di studio",
    "purpose": "Adattare servizi e campagne di marketing.",
    "retention": "120 giorni"
  },
  {
    "title": "Dati di comunicazione",
    "what": "Corrispondenza email",
    "purpose": "Fornire assistenza clienti e mantenere un registro delle comunicazioni.",
    "retention": "30 giorni"
  },
  {
    "title": "Preferenze e dati comportamentali",
    "what": "Interessi e preferenze dell’utente, Storico interazioni con prodotti o contenuti",
    "purpose": "Personalizzare raccomandazioni, annunci e contenuti.",
    "retention": "30 giorni"
  },
  {
    "title": "Informazioni professionali",
    "what": "Posizione lavorativa, Nome azienda, Email di lavoro",
    "purpose": "Supportare i rapporti commerciali e personalizzare i contenuti per utenti professionali.",
    "retention": "60 giorni"
  },
  {
    "title": "Consenso e documenti legali",
    "what": "Moduli di consenso",
    "purpose": "Adempiere obblighi legali e normativi.",
    "retention": "68 giorni"
  }
];

export default function PrivacyPolicyPage() {
  return (
    <div className="pg-privacy">
      <Header />
      <MobileMenu />
      <main className="privacy-page">
        <section className="privacy-hero">
          <span className="eyebrow">Informativa</span>
          <h1>Privacy Policy</h1>
          <div className="dates">
            <div>Data di entrata in vigore: 02 marzo 2026</div>
            <div>Aggiornato il: 17 dicembre 2026</div>
          </div>
        </section>

        <div className="privacy-body">
          <p>
            Questa Informativa sulla Privacy spiega le politiche di https://cicostudio.it/ riguardo alla raccolta,
            all’utilizzo, alla divulgazione e alla protezione dei dati personali che raccogliamo quando accedi a
            https://cicostudio.it/ (il “Servizio”). Questa Informativa sulla Privacy definisce e descrive i tuoi diritti
            in materia di privacy e come sei protetto secondo le leggi sulla privacy applicabili.
          </p>
          <p>
            Utilizzando il nostro Servizio, acconsenti alla raccolta e all’utilizzo dei tuoi dati personali in conformità
            con questa Informativa sulla Privacy. Ti preghiamo di non accedere o utilizzare il nostro Servizio se non
            acconsenti alla raccolta e all’utilizzo delle tue informazioni come descritto in questa Informativa sulla
            Privacy. Questa Informativa sulla Privacy è stata creata con l’aiuto del{" "}
            <a href="https://cookie-script.com/privacy-policy-generator" target="_blank" rel="noopener noreferrer">
              CookieScript Privacy Policy Generator
            </a>
            .
          </p>

          <h2>Quali informazioni raccogliamo, per quali scopi e su quale base giuridica</h2>
          <p>Le definizioni delle basi giuridiche utilizzate di seguito sono da intendersi come segue:</p>
          <ul>
            <li>
              <b>Interesse legittimo:</b> interesse della Società o di terzi, a condizione che i tuoi interessi o i tuoi
              diritti fondamentali e le tue libertà non prevalgano, e tale utilizzo dei tuoi dati personali sia
              bilanciato rispetto ai tuoi diritti e alle tue libertà.
            </li>
            <li>
              <b>Esecuzione del contratto:</b> trattamento dei tuoi dati personali necessario per l’esecuzione di un
              contratto di cui sei parte o per l’adozione di misure precontrattuali su tua richiesta.
            </li>
            <li>
              <b>Obblighi legali:</b> trattamento dei tuoi dati personali necessario per adempiere a obblighi legali o
              normativi a cui siamo soggetti.
            </li>
            <li>
              <b>Consenso:</b> il tuo consenso indica qualsiasi manifestazione di volontà libera, specifica, informata e
              inequivoca con la quale, mediante dichiarazione o azione positiva inequivocabile, acconsenti al
              trattamento dei tuoi dati personali. Possiamo richiedere il tuo consenso per il trattamento quando non
              abbiamo un’altra base giuridica.
            </li>
          </ul>

          {dataCategories.map((c) => (
            <div key={c.title}>
              <h3>{c.title}</h3>
              <p>
                <b>Cosa raccogliamo:</b> {c.what}
                <br />
                <b>Scopo:</b> {c.purpose}
                <br />
                <b>Periodo di conservazione:</b> {c.retention}
                <br />
                <b>Base giuridica:</b> Consenso
              </p>
            </div>
          ))}

          <h2>Come otteniamo i tuoi dati personali</h2>
          <h3>Raccogliamo informazioni che ci fornisci direttamente quando:</h3>
          <ul>
            <li>Compili qualsiasi modulo</li>
            <li>Corrispondi con noi</li>
            <li>Parli con un membro del team di supporto clienti</li>
            <li>Ci contatti per altri motivi</li>
          </ul>

          <h3>Requisiti per la fornitura dei dati personali</h3>
          <p>
            In alcuni casi, la fornitura di dati personali è un requisito legale o contrattuale, o un requisito
            necessario per stipulare un contratto.
            <br />
            <b>Requisito contrattuale:</b> Nome, cognome, telefono ed email per tenerci in contatto con il cliente
            <br />
            Se non fornisci i dati richiesti: Li useremo per inviare comunicazioni di vario genere al cliente
          </p>

          <h2>Come condividiamo le tue informazioni</h2>
          <h3>
            Giovanni Arturo Costagliola può divulgare i tuoi dati personali ai destinatari delle seguenti categorie:
          </h3>
          <ul>
            <li>
              Con il tuo consenso. Giovanni Arturo Costagliola condividerà le tue informazioni per qualsiasi scopo con il
              tuo consenso esplicito.
            </li>
          </ul>
          <p>
            Non trasferiamo dati personali verso alcun paese terzo al di fuori dello Spazio Economico Europeo (SEE).
          </p>

          <h2>Diritti dell’interessato</h2>
          <h3>Hai i seguenti diritti in relazione ai tuoi dati personali:</h3>
          <ul>
            <li>
              <b>Diritto di accesso:</b> Puoi richiedere una copia dei dati personali che deteniamo su di te.
            </li>
            <li>
              <b>Diritto di rettifica:</b> Puoi chiederci di correggere eventuali informazioni inaccurate o incomplete.
            </li>
            <li>
              <b>Diritto alla cancellazione (diritto all’oblio):</b> In determinate condizioni, puoi richiedere la
              cancellazione dei tuoi dati personali.
            </li>
            <li>
              <b>Diritto di limitazione del trattamento:</b> Puoi richiedere la limitazione del trattamento dei tuoi dati
              personali in circostanze specifiche.
            </li>
            <li>
              <b>Diritto alla portabilità dei dati:</b> Hai il diritto di ricevere i tuoi dati personali in un formato
              strutturato, di uso comune e leggibile da dispositivo automatico e di trasmetterli a un altro titolare del
              trattamento.
            </li>
            <li>
              <b>Diritto di opposizione:</b> In alcuni casi, puoi opporti al trattamento dei tuoi dati personali.
            </li>
            <li>
              <b>Diritto di essere informato:</b> Hai il diritto di ricevere informazioni chiare, trasparenti e
              facilmente comprensibili su come trattiamo i tuoi dati personali.
            </li>
          </ul>

          <h3>Revoca del consenso</h3>
          <p>
            In conformità all’articolo 13(2)(c) del GDPR, hai il diritto di revocare il tuo consenso al trattamento dei
            tuoi dati personali in qualsiasi momento. In qualità di visitatore di questo sito web, puoi regolare o
            revocare facilmente il tuo consenso direttamente tramite il banner dei consensi presente sul sito. In
            alternativa, se preferisci, puoi contattare il gestore del sito web utilizzando i recapiti forniti in questa
            informativa sulla privacy. Ti preghiamo di notare che la revoca del consenso non influisce sulla liceità di
            alcun trattamento effettuato prima della revoca.
          </p>
          <p>
            Per esercitare tali diritti, contattaci all’indirizzo{" "}
            <a href="mailto:hello@cicostudio.it">hello@cicostudio.it</a>.
          </p>
          <p>
            Espleteremo i tuoi diritti solo dopo aver ricevuto la tua richiesta scritta per l’esercizio di uno specifico
            diritto indicato sopra e solo dopo aver verificato la validità della tua identità.
          </p>
          <p>
            Le tue richieste saranno soddisfatte, oppure il soddisfacimento sarà rifiutato specificando i motivi di tale
            rifiuto, entro un mese dalla data di presentazione della richiesta conforme alle nostre regole interne e al
            GDPR. Tale termine può essere prorogato di ulteriori due mesi se la richiesta riguarda un ampio volume di
            dati personali o altre richieste esaminate contemporaneamente. Ti informeremo di tale proroga entro un mese
            dal ricevimento della richiesta, indicando le ragioni del ritardo. Ti forniremo una risposta nella modalità
            da te scelta.
          </p>
          <p>
            Potremmo rifiutare di soddisfare la tua richiesta se si applicano le eccezioni e/o limitazioni all’esercizio
            dei diritti degli interessati previste dal GDPR e/o se la tua richiesta risulta manifestamente infondata o
            eccessiva. Se rifiutiamo di soddisfare la tua richiesta, ti forniremo per iscritto i motivi di tale rifiuto.
          </p>

          <h2>Diritto di proporre un reclamo a un’autorità di controllo competente</h2>
          <p>
            Hai il diritto di proporre un reclamo a un’autorità di controllo competente, se ritieni che i tuoi dati
            personali siano trattati in modo da violare i tuoi diritti e interessi legittimi stabiliti dalla
            legislazione applicabile. Puoi presentare reclamo conformemente alle procedure stabilite dal Garante per la
            protezione dei dati personali della Repubblica Italiana, reperibili al seguente link:{" "}
            <a href="http://www.garanteprivacy.it/" target="_blank" rel="noopener noreferrer">
              http://www.garanteprivacy.it/
            </a>
            .
          </p>

          <h2>Sicurezza</h2>
          <p>
            Si prega di notare che, sebbene nessun sistema tecnologico sia completamente sicuro, implementiamo misure di
            sicurezza adeguate per minimizzare i rischi di accesso non autorizzato o uso improprio delle tue informazioni
            personali.
          </p>
          <ul>
            <li>
              Noi e i nostri fornitori di servizi terzi che possono essere coinvolti nel trattamento dei dati personali
              per nostro conto (per le finalità indicate sopra) siamo contrattualmente obbligati a rispettare la
              riservatezza dei dati personali.
            </li>
            <li>
              Applichiamo pratiche e procedure di sicurezza ragionevoli per contribuire a proteggere la riservatezza e la
              sicurezza delle tue informazioni, comprese eventuali informazioni personali non pubbliche. Proteggiamo le
              tue informazioni utilizzando misure di sicurezza fisiche, tecniche e amministrative ragionevoli, anche
              limitando l’accesso alle tue informazioni ai dipendenti che ne hanno effettiva necessità.
            </li>
          </ul>

          <h2>Modifiche a questa informativa</h2>
          <p>
            Rivediamo regolarmente questa Informativa sulla Privacy e ci riserviamo il diritto di modificarla in
            qualsiasi momento in conformità alle leggi e ai regolamenti applicabili. Qualsiasi modifica entrerà in
            vigore immediatamente al momento della pubblicazione sul nostro Sito web.
          </p>
          <p>
            Ti invitiamo a rivedere periodicamente questa Informativa sulla Privacy per rimanere aggiornato su eventuali
            modifiche.
          </p>

          <h2>Contattaci</h2>
          <p>Per qualsiasi domanda, contattaci attraverso i seguenti metodi:</p>
          <ul>
            <li>Nome: Giovanni Arturo Costagliola</li>
            <li>Indirizzo: Corso Calatafimi, 1002/A</li>
            <li>
              Email: <a href="mailto:hello@cicostudio.it">hello@cicostudio.it</a>
            </li>
            <li>Sito web: https://cicostudio.it/</li>
          </ul>
          <p>
            Per eventuali dubbi o domande relative al trattamento delle tue informazioni, puoi contattare il nostro
            Privacy Officer presso Giovanni Costagliola, <a href="mailto:hello@cicostudio.it">hello@cicostudio.it</a>.
          </p>
        </div>
      </main>
      <Footer slim claim={<>Parliamone</>} />
      <ClientInteractions />
    </div>
  );
}
