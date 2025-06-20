import { deployBack } from "./deploy-back";
import { deployFront } from "./deploy-front";

async function deploy() {
  deployBack();

  // no longer needed with amplify deploy
  // await deployFront();
}

deploy();
