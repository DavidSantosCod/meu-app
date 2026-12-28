// Conta na nuvem (Firebase). Este arquivo vira um pacote separado (nuvem.js) e so e baixado por quem usa conta.
// A chave abaixo e publica por natureza: quem protege os dados sao as regras do banco (cada jogador so le e grava o que e seu).
import { initializeApp } from 'firebase/app'
import { initializeAuth, indexedDBLocalPersistence, browserLocalPersistence, browserPopupRedirectResolver, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signInWithCredential, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, signOut } from 'firebase/auth'
import { getFirestore, collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore/lite'
const app = initializeApp({ apiKey: 'AIzaSyD8mU-_pMx6fSE-FvlpH-AcGn6-riJbIAc', authDomain: 'eldoria-e4f96.firebaseapp.com', projectId: 'eldoria-e4f96', storageBucket: 'eldoria-e4f96.firebasestorage.app', messagingSenderId: '455251314606', appId: '1:455251314606:web:f0fa8f0cbe75137befea3f' })
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence], popupRedirectResolver: browserPopupRedirectResolver }), db = getFirestore(app); auth.languageCode = 'pt-BR'
const pronto = new Promise(ok => { const fim = onAuthStateChanged(auth, () => { fim(); ok() }, () => ok()) })
const U = u => u ? { uid: u.uid, nome: u.displayName || (u.email || '').split('@')[0] || 'Jogador', email: u.email || '' } : null
const herois = () => collection(db, 'usuarios', auth.currentUser.uid, 'herois')
export const nuvem = {
  usuario: async () => { await pronto; return U(auth.currentUser) },
  google: async () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); return U((await signInWithPopup(auth, p)).user) },
  // para o app: o navegador pega o token e o app entra com ele
  googleToken: async () => { const p = new GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' }); const c = GoogleAuthProvider.credentialFromResult(await signInWithPopup(auth, p)); if (!c?.idToken) throw new Error('sem token'); return c.idToken },
  googleApp: async t => U((await signInWithCredential(auth, GoogleAuthProvider.credential(t))).user),
  entrar: async (email, senha) => U((await signInWithEmailAndPassword(auth, email, senha)).user),
  criar: async (email, senha) => U((await createUserWithEmailAndPassword(auth, email, senha)).user),
  esqueci: email => sendPasswordResetEmail(auth, email),
  sair: () => signOut(auth),
  // cada heroi e um documento: { d: heroi em texto, mod: quando mudou }
  baixar: async () => (await getDocs(herois())).docs.map(d => d.data()),
  // amigos: lista privada da conta e cartao publico (so le quem sabe o codigo)
  social: async () => { const d = await getDoc(doc(db, 'usuarios', auth.currentUser.uid, 'social', 'eu')); return d.exists() ? d.data() : null },
  socialGravar: s => setDoc(doc(db, 'usuarios', auth.currentUser.uid, 'social', 'eu'), s),
  cartao: async cod => { const d = await getDoc(doc(db, 'amigos', cod)); return d.exists() ? d.data() : null },
  cartaoGravar: (cod, c) => setDoc(doc(db, 'amigos', cod), { ...c, uid: auth.currentUser.uid }),
  subir: lista => Promise.all(lista.map(h => setDoc(doc(herois(), h.id), { d: JSON.stringify(h), mod: h.mod || 0, nome: String(h.nome || ''), nivel: h.nivel | 0 }))),
}
