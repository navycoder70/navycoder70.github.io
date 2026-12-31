import { chooseMove } from "./computer.js";
self.onmessage = ({data}) => self.postMessage(chooseMove(data.moves, data.level));
