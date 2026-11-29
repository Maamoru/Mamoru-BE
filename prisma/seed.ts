import "dotenv/config";

async function main() {
  console.log("Seed ready");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
