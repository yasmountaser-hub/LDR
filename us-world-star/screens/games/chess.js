import { GameState, CHARS } from '../../state.js';
import { renderNavBar } from '../nav.js';

// Chess piece unicode
const PIECES = {
  wK:'♔',wQ:'♕',wR:'♖',wB:'♗',wN:'♘',wP:'♙',
  bK:'♚',bQ:'♛',bR:'♜',bB:'♝',bN:'♞',bP:'♟'
};

function initBoard() {
  const b = Array(8).fill(null).map(() => Array(8).fill(null));
  const back = ['R','N','B','Q','K','B','N','R'];
  for(let c=0;c<8;c++){
    b[0][c] = {color:'b',type:back[c]};
    b[1][c] = {color:'b',type:'P'};
    b[6][c] = {color:'w',type:'P'};
    b[7][c] = {color:'w',type:back[c]};
  }
  return b;
}

function pieceKey(p){ return p ? (p.color + p.type) : null; }

function inBounds(r,c){ return r>=0&&r<8&&c>=0&&c<8; }

function getMoves(board, row, col, lastMove, castling) {
  const piece = board[row][col];
  if(!piece) return [];
  const {color, type} = piece;
  const moves = [];
  const opp = color==='w'?'b':'w';

  const slide = (dr,dc) => {
    let r=row+dr, c=col+dc;
    while(inBounds(r,c)){
      if(board[r][c]){
        if(board[r][c].color===opp) moves.push([r,c]);
        break;
      }
      moves.push([r,c]);
      r+=dr; c+=dc;
    }
  };

  if(type==='P'){
    const dir = color==='w'?-1:1;
    const startRow = color==='w'?6:1;
    if(inBounds(row+dir,col)&&!board[row+dir][col]){
      moves.push([row+dir,col]);
      if(row===startRow&&!board[row+2*dir][col]) moves.push([row+2*dir,col]);
    }
    for(const dc of[-1,1]){
      if(inBounds(row+dir,col+dc)){
        if(board[row+dir][col+dc]?.color===opp) moves.push([row+dir,col+dc]);
        // En passant
        if(lastMove && lastMove.type==='P' && lastMove.toRow===row && lastMove.toCol===col+dc &&
           Math.abs(lastMove.fromRow-lastMove.toRow)===2) moves.push([row+dir,col+dc]);
      }
    }
  } else if(type==='N'){
    for(const [dr,dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]){
      const r=row+dr, c=col+dc;
      if(inBounds(r,c)&&board[r][c]?.color!==color) moves.push([r,c]);
    }
  } else if(type==='B'){
    for(const [dr,dc] of [[-1,-1],[-1,1],[1,-1],[1,1]]) slide(dr,dc);
  } else if(type==='R'){
    for(const [dr,dc] of [[-1,0],[1,0],[0,-1],[0,1]]) slide(dr,dc);
  } else if(type==='Q'){
    for(const [dr,dc] of [[-1,-1],[-1,1],[1,-1],[1,1],[-1,0],[1,0],[0,-1],[0,1]]) slide(dr,dc);
  } else if(type==='K'){
    for(const [dr,dc] of [[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]]){
      const r=row+dr, c=col+dc;
      if(inBounds(r,c)&&board[r][c]?.color!==color) moves.push([r,c]);
    }
    // Castling
    if(castling){
      const rank = color==='w'?7:0;
      if(row===rank && col===4){
        if(castling[color+'K'] && !board[rank][5] && !board[rank][6] && board[rank][7]?.type==='R')
          moves.push([rank,6,'castle-k']);
        if(castling[color+'Q'] && !board[rank][3] && !board[rank][2] && !board[rank][1] && board[rank][0]?.type==='R')
          moves.push([rank,2,'castle-q']);
      }
    }
  }
  return moves;
}

function isInCheck(board, color) {
  let kr=-1,kc=-1;
  for(let r=0;r<8;r++) for(let c=0;c<8;c++) if(board[r][c]?.color===color&&board[r][c]?.type==='K'){kr=r;kc=c;}
  const opp = color==='w'?'b':'w';
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){
    if(board[r][c]?.color===opp){
      const moves = getMoves(board,r,c,null,null);
      if(moves.some(([mr,mc])=>mr===kr&&mc===kc)) return true;
    }
  }
  return false;
}

function getLegalMoves(board, row, col, lastMove, castling) {
  const piece = board[row][col];
  if(!piece) return [];
  const pseudo = getMoves(board,row,col,lastMove,castling);
  return pseudo.filter(([tr,tc]) => {
    const nb = board.map(r=>[...r]);
    nb[tr][tc] = nb[row][col];
    nb[row][col] = null;
    // Handle castling
    if(piece.type==='K' && Math.abs(tc-col)===2){
      const rank = piece.color==='w'?7:0;
      if(tc===6){nb[rank][5]=nb[rank][7];nb[rank][7]=null;}
      else{nb[rank][3]=nb[rank][0];nb[rank][0]=null;}
    }
    return !isInCheck(nb, piece.color);
  });
}

export function renderChess(root, params = {}) {
  let board = initBoard();
  let currentPlayer = 'w';
  let selected = null;
  let legalMoves = [];
  let lastMove = null;
  let castling = { wK:true, wQ:true, bK:true, bQ:true };
  let gameOver = false;
  let capturedW = [], capturedB = [];
  let moveHistory = [];

  const myName = GameState.getMyName();
  const partnerName = GameState.getPartnerName();
  const myChar = GameState.getMyCharacter();
  const partnerChar = GameState.getPartnerCharacter();

  function getStatus() {
    if(gameOver) return gameOver;
    const opp = currentPlayer==='w'?'b':'w';
    const inCheck = isInCheck(board, currentPlayer);
    let hasLegal = false;
    outer: for(let r=0;r<8;r++) for(let c=0;c<8;c++){
      if(board[r][c]?.color===currentPlayer){
        if(getLegalMoves(board,r,c,lastMove,castling).length>0){ hasLegal=true; break outer; }
      }
    }
    if(!hasLegal) return inCheck ? `Checkmate! ${currentPlayer==='w'?partnerName:myName} wins! 🏆` : 'Stalemate — draw! 🤝';
    if(inCheck) return `${currentPlayer==='w'?myName:partnerName} is in check! ⚠️`;
    return `${currentPlayer==='w'?myName:partnerName}'s turn`;
  }

  function cellSize() {
    return Math.min(Math.floor((Math.min(window.innerWidth, 440) - 40) / 8), 52);
  }

  function render() {
    const sz = cellSize();
    const status = getStatus();
    if(status.includes('Checkmate')||status.includes('Stalemate')) gameOver = status;

    root.innerHTML = `
    <div style="height:100vh;overflow-y:auto;color:white;">
      <div class="scroll-content" style="padding:16px;">

        <div style="display:flex;align-items:center;gap:10px;margin-bottom:14px;">
          <button onclick="window.navigate('games')" style="background:rgba(255,255,255,0.1);border:none;color:white;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:18px;">←</button>
          <h1 style="font-size:20px;font-weight:900;">Chess ♟</h1>
        </div>

        <!-- Players -->
        <div style="display:flex;justify-content:space-between;align-items:center;background:rgba(255,255,255,0.08);border-radius:14px;padding:10px 14px;margin-bottom:12px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:20px;">♟</span>
            <div>
              <div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.9);">${partnerName} (Black)</div>
              <div style="font-size:11px;color:rgba(255,255,255,0.5);">${capturedW.map(p=>PIECES['w'+p]).join(' ')}</div>
            </div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <div style="text-align:right">
              <div style="font-size:13px;font-weight:700;color:rgba(255,255,255,0.9);">${myName} (White)</div>
              <div style="font-size:11px;color:rgba(255,255,255,0.5);">${capturedB.map(p=>PIECES['b'+p]).join(' ')}</div>
            </div>
            <span style="font-size:20px;">♔</span>
          </div>
        </div>

        <!-- Status -->
        <div style="text-align:center;padding:8px;background:rgba(255,255,255,0.08);border-radius:10px;margin-bottom:12px;font-size:13px;font-weight:700;color:${gameOver?'#FFD700':status.includes('check')?'#ff6b9d':'rgba(255,255,255,0.8)'};">${status}</div>

        <!-- Board -->
        <div style="display:flex;justify-content:center;margin-bottom:16px;">
          <div>
            <!-- File labels top -->
            <div style="display:flex;margin-bottom:2px;padding-left:${sz/2}px;">
              ${['a','b','c','d','e','f','g','h'].map(l=>`<div style="width:${sz}px;text-align:center;font-size:10px;color:rgba(255,255,255,0.4);">${l}</div>`).join('')}
            </div>
            ${board.map((row, r) => `
              <div style="display:flex;align-items:center;">
                <div style="width:${sz/2}px;font-size:10px;color:rgba(255,255,255,0.4);text-align:center;">${8-r}</div>
                ${row.map((cell, c) => {
                  const isLight = (r+c)%2===0;
                  const isSelected = selected?.[0]===r && selected?.[1]===c;
                  const isLegal = legalMoves.some(([lr,lc])=>lr===r&&lc===c);
                  const isLastFrom = lastMove?.fromRow===r && lastMove?.fromCol===c;
                  const isLastTo = lastMove?.toRow===r && lastMove?.toCol===c;
                  let bg = isLight ? '#f0d9b5' : '#b58863';
                  if(isSelected) bg = '#7fc97f';
                  else if(isLastFrom||isLastTo) bg = isLight ? '#cdd96e' : '#aaa23a';
                  return `
                  <div onclick="window._chessClick(${r},${c})"
                    style="width:${sz}px;height:${sz}px;background:${bg};display:flex;align-items:center;justify-content:center;cursor:pointer;position:relative;user-select:none;">
                    ${isLegal ? `<div style="position:absolute;border-radius:50%;background:${cell?'rgba(0,0,0,0.35)':'rgba(0,0,0,0.25)'};${cell?`width:${sz}px;height:${sz}px;border:4px solid rgba(0,0,0,0.35);`:`width:${sz*0.3}px;height:${sz*0.3}px;`}"></div>` : ''}
                    <span style="font-size:${sz*0.65}px;line-height:1;position:relative;z-index:1;text-shadow:${cell?.color==='w'?'1px 1px 0 #555':'none'};">${cell?PIECES[cell.color+cell.type]:''}</span>
                  </div>`;
                }).join('')}
              </div>
            `).join('')}
          </div>
        </div>

        ${gameOver ? `
          <button onclick="window._chessReset()" class="btn-primary" style="width:100%;margin-bottom:8px;">🔄 Play Again</button>
        ` : ''}
        <button onclick="window.navigate('games')" class="btn-secondary" style="width:100%;">← Back to Library</button>

      </div>
      ${renderNavBar('games')}
    </div>`;
  }

  window._chessClick = (r, c) => {
    if(gameOver) return;
    const piece = board[r][c];

    if(selected) {
      const [sr, sc] = selected;
      const move = legalMoves.find(([lr,lc])=>lr===r&&lc===c);
      if(move) {
        // Execute move
        const moving = board[sr][sc];
        const captured = board[r][c];
        if(captured) {
          if(captured.color==='b') capturedB.push(captured.type);
          else capturedW.push(captured.type);
        }

        // En passant capture
        if(moving.type==='P' && sc!==c && !board[r][c]) {
          const epRow = moving.color==='w'?r+1:r-1;
          const ep = board[epRow][c];
          if(ep) { if(ep.color==='b') capturedB.push(ep.type); else capturedW.push(ep.type); }
          board[epRow][c]=null;
        }

        board[r][c] = moving;
        board[sr][sc] = null;
        lastMove = { fromRow:sr, fromCol:sc, toRow:r, toCol:c, type:moving.type, color:moving.color };

        // Castling
        if(moving.type==='K') {
          castling[moving.color+'K'] = false;
          castling[moving.color+'Q'] = false;
          const rank = moving.color==='w'?7:0;
          if(c===6){board[rank][5]=board[rank][7];board[rank][7]=null;}
          else if(c===2){board[rank][3]=board[rank][0];board[rank][0]=null;}
        }
        if(moving.type==='R'){
          if(sr===7&&sc===0) castling['wQ']=false;
          if(sr===7&&sc===7) castling['wK']=false;
          if(sr===0&&sc===0) castling['bQ']=false;
          if(sr===0&&sc===7) castling['bK']=false;
        }

        // Pawn promotion (auto-queen)
        if(moving.type==='P' && (r===0||r===7)) board[r][c] = {color:moving.color, type:'Q'};

        currentPlayer = currentPlayer==='w'?'b':'w';
        selected = null;
        legalMoves = [];
        render();
        return;
      }
      // Deselect or select new piece
      selected = null;
      legalMoves = [];
    }

    if(piece && piece.color===currentPlayer) {
      selected = [r,c];
      legalMoves = getLegalMoves(board, r, c, lastMove, castling);
    }
    render();
  };

  window._chessReset = () => {
    board = initBoard();
    currentPlayer = 'w';
    selected = null;
    legalMoves = [];
    lastMove = null;
    castling = { wK:true, wQ:true, bK:true, bQ:true };
    gameOver = false;
    capturedW = []; capturedB = [];
    render();
  };

  render();
}
