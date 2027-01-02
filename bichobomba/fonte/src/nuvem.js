// Conta na nuvem (Firebase, mesmo projeto do Eldoria). Pacote separado, baixado so por quem usa conta.
// A chave abaixo e publica por natureza: quem protege os dados sao as regras do banco (cada um so le e grava o que e seu).
import { initializeApp } from 'firebase/app'
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'firebase/auth'
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore/lite'
const app = initializeApp({ apiKey: 'AIzaSyD8mU-_pMx6fSE-FvlpH-AcGn6-riJbIAc', authDomain: 'eldoria-e4f96.firebaseapp.com', projectId: 'eldoria-e4f96', storageBucket: 'eldoria-e4f96.firebasestorage.app', messagingSenderId: '455251314606', appId: '1:455251314606:web:f0fa8f0cbe75137befea3f' })
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }), db = getFirestore(app); auth.languageCode = 'pt-BR'
const pronto = new Promise(ok => { const fim = onAuthStateChanged(auth, () => { fim(); ok() }, () => ok()) })
const U = u => u ? { uid: u.uid, nome: u.displayName || (u.email || '').split('@')[0] || 'Jogador', email: u.email || '' } : null
// fica junto da lista de amigos do Eldoria (usuarios/{uid}/social/...), que as regras do banco ja deixam o dono ler e gravar
const meu = () => doc(db, 'usuarios', auth.currentUser.uid, 'social', 'familiabomba')
export const nuvem = {
  usuario: async () => { await pronto; return U(auth.currentUser) },
  google: async () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return U((await signInWithPopup(auth, p)).user) },
  entrar: async (email, senha) => U((await signInWithEmailAndPassword(auth, email, senha)).user),
  criar: async (email, senha) => U((await createUserWithEmailAndPassword(auth, email, senha)).user),
  esqueci: email => sendPasswordResetEmail(auth, email),
  sair: () => signOut(auth),
  ler: async () => { const d = await getDoc(meu()); return d.exists() ? d.data() : null },
  gravar: d => setDoc(meu(), d),
}
