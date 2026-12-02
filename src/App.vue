<template>
  <div>
    <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />
    <ul>
      <li>
        <template v-for="temp in beverageStore.temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :id="`r${temp}`"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="b in beverageStore.bases" :key="b.id">
          <label>
            <input
              type="radio"
              name="bases"
              :id="`r${b.id}`"
              :value="b"
              v-model="beverageStore.currentBase"
            />
            {{ b.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="s in beverageStore.syrups" :key="s.id">
          <label>
            <input
              type="radio"
              name="syrups"
              :id="`r${s.id}`"
              :value="s"
              v-model="beverageStore.currentSyrup"
            />
            {{ s.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="c in beverageStore.creamers" :key="c.id">
          <label>
            <input
              type="radio"
              name="creamers"
              :id="`r${c.id}`"
              :value="c"
              v-model="beverageStore.currentCreamer"
            />
            {{ c.name }}
          </label>
        </template>
      </li>
    </ul>
    <div>
      <template v-if="beverageStore.user">
        <span>
          Signed in as
          {{ beverageStore.user.displayName || beverageStore.user.email }}
        </span>
        <button @click="signOutUser">Sign out</button>
      </template>
      <button v-else @click="withGoogle">Sign in with Google</button>
    </div>
    <input
      type="text"
      placeholder="Beverage Name"
      v-model="beverageStore.currentName"
    />
    <button @click="makeBeverage" :disabled="!beverageStore.user">
      🍺 Make Beverage
    </button>
    <p v-if="message">{{ message }}</p>
  </div>
  <div id="beverage-container" style="margin-top: 20px">
    <template v-for="beverage in beverageStore.beverages" :key="beverage.id">
      <label>
        <input
          type="radio"
          name="beverages"
          :id="beverage.id"
          :value="beverage"
          v-model="beverageStore.currentBeverage"
          @change="beverageStore.showBeverage()"
        />
        {{ beverage.name }}
      </label>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { auth } from "./firebase";
const beverageStore = useBeverageStore();

const message = ref("");

onMounted(() => {
  // the store's listener follows whoever is signed in
  onAuthStateChanged(auth, (user) => {
    beverageStore.setUser(user);
  });
});

async function withGoogle() {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
    message.value = "Signed in with Google.";
  } catch (error) {
    message.value = `Unable to sign in with Google: ${(error as Error).message}`;
  }
}

async function signOutUser() {
  try {
    await signOut(auth);
    message.value = "Signed out.";
  } catch (error) {
    message.value = `Unable to sign out: ${(error as Error).message}`;
  }
}

function makeBeverage() {
  message.value = beverageStore.makeBeverage();
}
</script>

<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}
ul {
  list-style: none;
}
</style>
