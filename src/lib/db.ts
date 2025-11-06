import oracledb from "oracledb";

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;

const ID = process.env.ORACLE_ID;
const PW = process.env.ORACLE_PW;
const connectString = process.env.ORACLE_CONNECT_STRING;

export async function getConnection() {
  const conn = await oracledb.getConnection({
    user: ID,
    password: PW,
    connectString: connectString,
  });

  return conn;
}
