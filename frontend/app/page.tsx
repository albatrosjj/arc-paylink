"use client";
import { useState } from "react";
import { ethers } from "ethers";
const CONTRACT_ADDRESS = "0x4573CdA7ec24743366ceBB2d3aA851B202463fE6";
const CONTRACT_ABI = ["function createLink(string memory _title, uint256 _amount) external returns (bytes32)","function pay(bytes32 _linkId) external","function getLink(bytes32 _linkId) external view returns (string memory, uint256, address, bool)"];
const USDC_ABI = ["function approve(address spender, uint256 amount) external returns (bool)"];
const USDC_ADDRESS = "0x3600000000000000000000000000000000000000";
export default function Home() {
  const [wallet, setWallet] = useState("");
  const [tab, setTab] = useState("create");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [createdLink, setCreatedLink] = useState("");
  const [payLinkId, setPayLinkId] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  async function connectWallet() {
    try {
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      setWallet(await signer.getAddress());
    } catch (e) { setStatus("Failed to connect wallet."); }
  }
  async function createLink() {
    try {
      setLoading(true); setStatus("Creating link...");
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const tx = await contract.createLink(title, ethers.parseUnits(amount, 6));
      const receipt = await tx.wait();
      setCreatedLink(receipt.logs[0].topics[1]);
      setStatus("Link created successfully!");
    } catch (e: any) { setStatus("Error: " + e.message); }
    finally { setLoading(false); }
  }
  async function payLink() {
    try {
      setLoading(true); setStatus("Processing payment...");
      const provider = new ethers.BrowserProvider((window as any).ethereum);
      const signer = await provider.getSigner();
      const usdc = new ethers.Contract(USDC_ADDRESS, USDC_ABI, signer);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const linkData = await contract.getLink(payLinkId);
      await (await usdc.approve(CONTRACT_ADDRESS, linkData[1])).wait();
      await (await contract.pay(payLinkId)).wait();
      setStatus("Payment completed successfully!");
    } catch (e: any) { setStatus("Error: " + e.message); }
    finally { setLoading(false); }
  }
  function copyLink() { const el = document.createElement("textarea"); el.value = createdLink; document.body.appendChild(el); el.select(); document.execCommand("copy"); document.body.removeChild(el); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  return (
    <div style={{minHeight:"100vh",background:"#0f0a1e",fontFamily:"Inter,sans-serif"}}>
      <nav style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"16px 24px",borderBottom:"0.5px solid rgba(255,255,255,0.08)"}}>
        <div style={{fontSize:"18px",fontWeight:500,color:"#fff"}}>Pay<span style={{color:"#7F77DD"}}>Link</span></div>
        <div style={{display:"flex",alignItems:"center",gap:"10px"}}>
          <div style={{background:"#1D1035",border:"0.5px solid #534AB7",color:"#AFA9EC",fontSize:"11px",padding:"3px 10px",borderRadius:"20px"}}>Arc Testnet</div>
          {wallet ? (
            <div style={{display:"flex",alignItems:"center",gap:"6px",background:"rgba(29,158,117,0.15)",border:"0.5px solid #0F6E56",borderRadius:"20px",padding:"4px 12px"}}>
              <div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#1D9E75"}}></div>
              <span style={{fontSize:"12px",color:"#5DCAA5"}}>{wallet.slice(0,6)}...{wallet.slice(-4)}</span>
            </div>
          ) : (
            <button onClick={connectWallet} style={{background:"transparent",border:"0.5px solid rgba(255,255,255,0.15)",color:"rgba(255,255,255,0.7)",borderRadius:"8px",padding:"6px 14px",fontSize:"12px",cursor:"pointer"}}>Connect Wallet</button>
          )}
        </div>
      </nav>
      <div style={{textAlign:"center",padding:"40px 24px 32px"}}>
        <h1 style={{fontSize:"28px",fontWeight:500,color:"#fff",lineHeight:1.3,marginBottom:"8px"}}>Send & receive <span style={{color:"#7F77DD"}}>USDC</span><br/>with a single link</h1>
        <p style={{fontSize:"14px",color:"rgba(255,255,255,0.45)"}}>Instant, borderless payments on Arc — powered by Circle</p>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"10px",margin:"0 24px 20px"}}>
        <div style={{background:"rgba(255,255,255,0.04)",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:"10px",padding:"14px"}}>
          <div style={{fontSize:"20px",fontWeight:500,color:"#fff"}}>$0.001</div>
          <div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)",marginTop:"2px"}}>Avg. gas fee</div>
        </div>
        <div style={{background:"rgba(255,255,255,0.04)",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:"10px",padding:"14px"}}>
          <div style={{fontSize:"20px",fontWeight:500,color:"#fff"}}>&lt;1s</div>
          <div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)",marginTop:"2px"}}>Settlement time</div>
        </div>
      </div>
      <div style={{display:"flex",gap:"6px",background:"rgba(255,255,255,0.04)",borderRadius:"10px",padding:"4px",margin:"0 24px 20px"}}>
        <button onClick={()=>setTab("create")} style={{flex:1,textAlign:"center",padding:"8px",fontSize:"13px",borderRadius:"7px",cursor:"pointer",border:"none",background:tab==="create"?"#534AB7":"transparent",color:tab==="create"?"#fff":"rgba(255,255,255,0.4)",fontWeight:tab==="create"?500:400}}>Create link</button>
        <button onClick={()=>setTab("pay")} style={{flex:1,textAlign:"center",padding:"8px",fontSize:"13px",borderRadius:"7px",cursor:"pointer",border:"none",background:tab==="pay"?"#534AB7":"transparent",color:tab==="pay"?"#fff":"rgba(255,255,255,0.4)",fontWeight:tab==="pay"?500:400}}>Pay</button>
      </div>
      <div style={{background:"rgba(255,255,255,0.04)",border:"0.5px solid rgba(255,255,255,0.08)",borderRadius:"14px",margin:"0 24px 16px",padding:"20px"}}>
        {tab==="create" ? (
          <>
            <div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:"6px"}}>Title</div>
            <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Logo Design" style={{width:"100%",background:"rgba(255,255,255,0.06)",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:"8px",padding:"10px 14px",fontSize:"14px",color:"#fff",marginBottom:"12px",outline:"none"}}/>
            <div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:"6px"}}>Amount (USDC)</div>
            <input value={amount} onChange={e=>setAmount(e.target.value)} placeholder="0.00" style={{width:"100%",background:"rgba(255,255,255,0.06)",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:"8px",padding:"10px 14px",fontSize:"14px",color:"#fff",marginBottom:"16px",outline:"none"}}/>
            <button onClick={createLink} disabled={loading||!title||!amount||!wallet} style={{width:"100%",background:"#534AB7",color:"#fff",border:"none",borderRadius:"10px",padding:"12px",fontSize:"14px",fontWeight:500,cursor:"pointer",opacity:(!title||!amount||!wallet)?0.5:1}}>{loading?"Processing...":"Generate payment link"}</button>
            {createdLink && (
              <div style={{marginTop:"16px",background:"rgba(83,74,183,0.15)",border:"0.5px solid #534AB7",borderRadius:"10px",padding:"14px"}}>
                <div style={{fontSize:"11px",color:"#AFA9EC",marginBottom:"6px"}}>Payment Link ID</div>
                <div style={{fontSize:"11px",fontFamily:"monospace",color:"#fff",wordBreak:"break-all",marginBottom:"10px"}}>{createdLink}</div>
                <button onClick={copyLink} style={{background:copied?"#1D9E75":"#534AB7",color:"#fff",border:"none",borderRadius:"6px",padding:"6px 14px",fontSize:"12px",cursor:"pointer"}}>{copied?"Copied!":"Copy link ID"}</button>
              </div>
            )}
          </>
        ) : (
          <>
            <div style={{fontSize:"11px",color:"rgba(255,255,255,0.35)",textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:"6px"}}>Link ID</div>
            <input value={payLinkId} onChange={e=>setPayLinkId(e.target.value)} placeholder="Paste link ID here" style={{width:"100%",background:"rgba(255,255,255,0.06)",border:"0.5px solid rgba(255,255,255,0.1)",borderRadius:"8px",padding:"10px 14px",fontSize:"14px",color:"#fff",marginBottom:"16px",outline:"none"}}/>
            <button onClick={payLink} disabled={loading||!payLinkId||!wallet} style={{width:"100%",background:"#1D9E75",color:"#fff",border:"none",borderRadius:"10px",padding:"12px",fontSize:"14px",fontWeight:500,cursor:"pointer",opacity:(!payLinkId||!wallet)?0.5:1}}>{loading?"Processing...":"Pay now"}</button>
          </>
        )}
      </div>
      {status && (
        <div style={{margin:"0 24px 16px",background:status.startsWith("Error")?"rgba(226,75,74,0.1)":"rgba(29,158,117,0.1)",border:`0.5px solid ${status.startsWith("Error")?"#A32D2D":"#0F6E56"}`,borderRadius:"10px",padding:"12px 16px",fontSize:"13px",color:status.startsWith("Error")?"#F09595":"#5DCAA5"}}>{status}</div>
      )}
      <div style={{display:"flex",alignItems:"center",gap:"6px",justifyContent:"center",padding:"16px"}}>
        <div style={{width:"6px",height:"6px",borderRadius:"50%",background:"#534AB7"}}></div>
        <span style={{fontSize:"11px",color:"rgba(255,255,255,0.25)"}}>Powered by Arc — Circle's stablecoin L1</span>
      </div>
    </div>
  );
}
