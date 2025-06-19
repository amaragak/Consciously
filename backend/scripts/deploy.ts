import { deployBack } from "./deploy-back";
import { deployFront } from "./deploy-front";

async function deploy() {
  deployBack();
  await deployFront();
}

deploy();
