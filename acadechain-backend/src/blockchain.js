// Simulierte Blockchain (rein In-Memory, kein echtes Hyperledger/Distributed Ledger).
// Dient als Demo dafuer, wie Zeugnis-Hashes manipulationssicher verkettet werden koennen.
const { sha256 } = require('./utils/hash');

/**
 * Ein einzelner Block der simulierten Blockchain.
 * Wichtig: Es werden NIEMALS die echten Zeugnisdaten im Block gespeichert (DSGVO-konform),
 * sondern ausschliesslich der SHA-256 Hash der Zeugnisdaten sowie Metainformationen.
 */
class Block {
  constructor(index, timestamp, data, previousHash = '') {
    this.index = index;
    this.timestamp = timestamp;
    this.previousHash = previousHash;
    this.data = data; // z.B. { credentialId, hash, action }
    this.hash = this.calculateHash();
  }

  // Berechnet den Hash des Blocks aus allen relevanten Feldern.
  // Aendert sich auch nur ein einziges Zeichen der Daten, aendert sich der gesamte Hash.
  calculateHash() {
    return sha256({
      index: this.index,
      timestamp: this.timestamp,
      previousHash: this.previousHash,
      data: this.data
    });
  }
}

/**
 * Die simulierte Blockchain: eine verkettete Liste von Bloecken im Arbeitsspeicher.
 * Jeder Block verweist per Hash auf seinen Vorgaenger, wodurch nachtraegliche
 * Manipulationen an aelteren Bloecken erkennbar werden (Integritaetspruefung).
 */
class Blockchain {
  constructor() {
    this.chain = [this.createGenesisBlock()];
  }

  // Der erste Block der Kette ("Genesis-Block"), er hat keinen Vorgaenger.
  createGenesisBlock() {
    return new Block(0, new Date().toISOString(), { info: 'Genesis-Block der AcadeChain' }, '0');
  }

  // Liefert den zuletzt hinzugefuegten Block der Kette.
  getLatestBlock() {
    return this.chain[this.chain.length - 1];
  }

  // Fuegt einen neuen Block mit den uebergebenen Daten an die Kette an.
  addBlock(data) {
    const previousBlock = this.getLatestBlock();
    const newBlock = new Block(
      previousBlock.index + 1,
      new Date().toISOString(),
      data,
      previousBlock.hash
    );
    this.chain.push(newBlock);
    return newBlock;
  }

  // Prueft die Integritaet der gesamten Kette:
  // 1) Stimmt der gespeicherte Hash jedes Blocks mit dem neu berechneten Hash ueberein?
  // 2) Verweist jeder Block korrekt auf den Hash seines Vorgaengers?
  isChainValid() {
    for (let i = 1; i < this.chain.length; i++) {
      const currentBlock = this.chain[i];
      const previousBlock = this.chain[i - 1];

      if (currentBlock.hash !== currentBlock.calculateHash()) {
        return false;
      }
      if (currentBlock.previousHash !== previousBlock.hash) {
        return false;
      }
    }
    return true;
  }

  // Sucht alle Bloecke, die sich auf eine bestimmte Zeugnis-ID beziehen
  // (z.B. ein ISSUE-Block und ggf. ein spaeterer REVOKE-Block).
  findBlocksByCredentialId(credentialId) {
    return this.chain.filter(
      (block) => block.data && block.data.credentialId === credentialId
    );
  }
}

// Singleton-Instanz: Die gesamte Anwendung teilt sich dieselbe Blockchain im Speicher.
const blockchain = new Blockchain();

module.exports = blockchain;
