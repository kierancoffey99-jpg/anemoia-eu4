const fs=require('fs');for(const f of process.argv.slice(2)){let b=fs.readFileSync(f);if(!(b[0]==0xEF&&b[1]==0xBB&&b[2]==0xBF)){fs.writeFileSync(f,Buffer.concat([Buffer.from([0xEF,0xBB,0xBF]),b]))}}
