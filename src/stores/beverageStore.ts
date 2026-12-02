import { defineStore } from "pinia";
import {
  BaseBeverageType,
  CreamerType,
  SyrupType,
  BeverageType,
} from "../types/beverage";
import tempretures from "../data/tempretures.json";
import db from "../firebase.ts";
import {
  collection,
  getDocs,
  setDoc,
  doc,
  query,
  where,
  QuerySnapshot,
  QueryDocumentSnapshot,
  onSnapshot,
  Unsubscribe,
} from "firebase/firestore";
import { User } from "firebase/auth";

export const useBeverageStore = defineStore("BeverageStore", {
  state: () => ({
    temps: tempretures,
    currentTemp: tempretures[0],
    bases: [] as BaseBeverageType[],
    currentBase: null as BaseBeverageType | null,
    syrups: [] as SyrupType[],
    currentSyrup: null as SyrupType | null,
    creamers: [] as CreamerType[],
    currentCreamer: null as CreamerType | null,
    beverages: [] as BeverageType[],
    currentBeverage: null as BeverageType | null,
    currentName: "",
    user: null as User | null,
    snapshotUnsubscribe: null as Unsubscribe | null,
  }),

  actions: {
    async init() {
      const bases: QuerySnapshot = await getDocs(collection(db, "bases"));
      this.bases = bases.docs.map((d: QueryDocumentSnapshot) => ({
        id: d.id,
        name: d.data().name,
        color: d.data().color,
      }));
      this.currentBase = this.bases[0];

      const creamers: QuerySnapshot = await getDocs(collection(db, "creamers"));
      this.creamers = creamers.docs.map((d: QueryDocumentSnapshot) => ({
        id: d.id,
        name: d.data().name,
        color: d.data().color,
      }));
      this.currentCreamer = this.creamers[0];

      const syrups: QuerySnapshot = await getDocs(collection(db, "syrups"));
      this.syrups = syrups.docs.map((d: QueryDocumentSnapshot) => ({
        id: d.id,
        name: d.data().name,
        color: d.data().color,
      }));
      this.currentSyrup = this.syrups[0];
    },

    setUser(user: User | null) {
      this.user = user;

      // stop listening to the previous user's beverages
      if (this.snapshotUnsubscribe) {
        this.snapshotUnsubscribe();
        this.snapshotUnsubscribe = null;
      }

      if (!user) {
        this.beverages = [];
        this.currentBeverage = null;
        this.currentName = "";
        return;
      }

      const q = query(collection(db, "beverages"), where("uid", "==", user.uid));
      this.snapshotUnsubscribe = onSnapshot(q, (snapshot: QuerySnapshot) => {
        this.beverages = snapshot.docs.map((d: QueryDocumentSnapshot) => ({
          id: d.id,
          uid: d.data().uid,
          name: d.data().name,
          temp: d.data().temp,
          base: d.data().base,
          syrup: d.data().syrup,
          creamer: d.data().creamer,
        }));
        // keep the selected beverage if it's still there, otherwise pick the first
        this.currentBeverage =
          this.beverages.find((b) => b.id === this.currentBeverage?.id) ??
          this.beverages[0] ??
          null;
        this.showBeverage();
      });
    },

    makeBeverage() {
      if (!this.user) {
        return "No user logged in, please sign in first.";
      }
      const name = this.currentName.trim();
      if (!name || !this.currentBase || !this.currentCreamer || !this.currentSyrup) {
        return "Please complete all beverage options and the name before making a beverage.";
      }

      const beverage: BeverageType = {
        id: `${this.user.uid}-${Date.now()}`,
        uid: this.user.uid,
        name,
        temp: this.currentTemp,
        base: this.currentBase,
        syrup: this.currentSyrup,
        creamer: this.currentCreamer,
      };
      setDoc(doc(db, "beverages", beverage.id), beverage).catch((error) => {
        console.error("Error adding beverage: ", error);
      });

      this.beverages.push(beverage);
      this.currentBeverage = beverage;
      return `Beverage ${name} made successfully!`;
    },

    showBeverage() {
      if (!this.currentBeverage) return;
      this.currentName = this.currentBeverage.name;
      this.currentTemp = this.currentBeverage.temp;
      this.currentBase = this.currentBeverage.base;
      this.currentSyrup = this.currentBeverage.syrup;
      this.currentCreamer = this.currentBeverage.creamer;
    },
  },
});
