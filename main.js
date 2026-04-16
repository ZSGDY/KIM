document.addEventListener('DOMContentLoaded', () => {
    // Scroll Reveal Animation
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, observerOptions);

    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => observer.observe(el));

    // Hero Mouse Parallax Effect
    const hero = document.querySelector('.hero');
    const heroBg = document.querySelector('.hero::before'); // note: can't select pseudo-elements directly, use style on parent or a real element

    // Re-select because we can't style pseudo-elements easily with JS, better to use a real bg div
    // But since I used ::before, I'll apply style to the hero to set a CSS variable
    hero.addEventListener('mousemove', (e) => {
        const x = e.clientX / window.innerWidth;
        const y = e.clientY / window.innerHeight;
        
        hero.style.setProperty('--mouse-x', (x - 0.5) * 30 + 'px');
        hero.style.setProperty('--mouse-y', (y - 0.5) * 30 + 'px');
    });

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });

    // --- Free Board Logic (LocalStorage) ---
    const boardForm = document.getElementById('boardForm');
    const boardList = document.getElementById('boardList');
    const adminBtn = document.getElementById('adminBtn');
    
    let isAdmin = sessionStorage.getItem('isAdmin') === 'true';

    if (adminBtn) {
        adminBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (isAdmin) {
                isAdmin = false;
                sessionStorage.setItem('isAdmin', 'false');
                alert('관리자 모드가 해제되었습니다.');
                location.reload();
            } else {
                isAdmin = true;
                sessionStorage.setItem('isAdmin', 'true');
                alert('관리자 모드로 접속했습니다.');
                location.reload();
            }
        });
    }

    if (boardForm && boardList) {
        let posts = JSON.parse(localStorage.getItem('freeBoardPosts')) || [];

        const showFormBtn = document.getElementById('showFormBtn');
        if (showFormBtn) {
            showFormBtn.addEventListener('click', () => {
                boardForm.style.display = 'block';
                showFormBtn.style.display = 'none';
                boardForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }

        const boardSecret = document.getElementById('boardSecret');
        const boardSecretPw = document.getElementById('boardSecretPw');
        if (boardSecret) {
            boardSecret.addEventListener('change', () => {
                if (boardSecretPw) {
                    boardSecretPw.style.display = boardSecret.checked ? 'block' : 'none';
                }
            });
        }

        window.togglePostContent = (index) => {
            const wrapper = document.getElementById(`postBodyWrapper-${index}`);
            if(wrapper) {
                if (wrapper.style.display === 'none') {
                    wrapper.style.display = 'block';
                    if (posts[index].views === undefined) posts[index].views = 0;
                    posts[index].views++;
                    savePosts();
                    const viewsEl = document.getElementById(`postViews-${index}`);
                    if(viewsEl) viewsEl.innerText = posts[index].views;
                } else {
                    wrapper.style.display = 'none';
                }
            }
        };

        window.unlockSecretPost = (index) => {
            let pw = prompt('비밀번호를 입력하세요:');
            if (pw === posts[index].secretPw) {
                const titleSpan = document.getElementById(`postTitle-${index}`);
                if(titleSpan) {
                    titleSpan.innerHTML = posts[index].content.split('\n')[0].substring(0, 40) + (posts[index].content.length > 40 ? '...' : '');
                }
                const titleLock = document.getElementById(`postLockIcon-${index}`);
                if(titleLock) titleLock.style.display = 'none';

                document.getElementById(`lockNotice-${index}`).style.display = 'none';
                document.getElementById(`postBody-${index}`).style.display = 'block';
            } else if (pw !== null) {
                alert('비밀번호가 일치하지 않습니다.');
            }
        };

        const savePosts = () => {
            localStorage.setItem('freeBoardPosts', JSON.stringify(posts));
        };

        window.deletePost = (pIndex) => {
            if (!isAdmin) return alert('관리자 권한이 필요합니다.');
            if (confirm('이 게시글을 삭제하시겠습니까?')) {
                posts.splice(pIndex, 1);
                savePosts();
                renderPosts();
            }
        };

        window.editPost = (pIndex) => {
            if (!isAdmin) return alert('관리자 권한이 필요합니다.');
            const newContent = prompt('게시글을 수정합니다:', posts[pIndex].content);
            if (newContent !== null && newContent.trim() !== '') {
                posts[pIndex].content = newContent;
                savePosts();
                renderPosts();
            }
        };

        window.deleteReply = (pIndex, rIndex) => {
            if (!isAdmin) return alert('관리자 권한이 필요합니다.');
            if (confirm('이 답글을 삭제하시겠습니까?')) {
                posts[pIndex].replies.splice(rIndex, 1);
                savePosts();
                renderPosts();
            }
        };

        const renderPosts = () => {
             boardList.innerHTML = '';
             if (posts.length === 0) {
                 boardList.innerHTML = '<p style="text-align:center; color:#999; margin-top:20px; padding:30px;">등록된 게시글이 없습니다. 첫 번째 글을 남겨주세요!</p>';
                 return;
             }

             posts.forEach((post, postIndex) => {
                 const postEl = document.createElement('div');
                 postEl.className = 'board-list-item';
                 
                 let repliesHtml = '';
                 if (post.replies && post.replies.length > 0) {
                     repliesHtml = `<div class="replies-container">` + 
                         post.replies.map((r, rIndex) => `
                             <div class="reply-item">
                                 <div style="display:flex; justify-content:space-between; align-items:center;">
                                     <div><strong>${r.author}</strong> <span style="color:#aaa; font-size:0.8rem; margin-left:10px;">${r.date}</span></div>
                                     ${isAdmin ? `<button type="button" style="color:red; background:none; border:none; cursor:pointer; font-size:0.8rem; text-decoration:underline;" onclick="deleteReply(${postIndex}, ${rIndex})">삭제</button>` : ''}
                                 </div>
                                 <p style="margin-top:8px; white-space:pre-wrap;">${r.content}</p>
                             </div>
                         `).join('') + `</div>`;
                 }

                 let adminPostControls = isAdmin ? `
                     <div>
                         <button type="button" style="color:#0056D2; background:none; border:none; cursor:pointer; font-size:0.85rem; text-decoration:underline; margin-right:10px;" onclick="editPost(${postIndex})">수정</button>
                         <button type="button" style="color:red; background:none; border:none; cursor:pointer; font-size:0.85rem; text-decoration:underline;" onclick="deletePost(${postIndex})">게시글 삭제</button>
                     </div>
                 ` : '';

                 const isLocked = post.isSecret && !isAdmin;
                 const shortContent = post.content.split('\n')[0].substring(0, 40) + (post.content.length > 40 ? '...' : '');
                 const titleText = isLocked ? '비밀글입니다.' : shortContent;
                 const dateOnly = post.date.includes('오') ? post.date.split('오')[0].trim() : post.date.split(' ')[0];
                 const postNum = posts.length - postIndex;
                 const viewsCount = post.views || 0;
                 
                 postEl.innerHTML = `
                      <div class="list-item-header" onclick="togglePostContent(${postIndex})">
                          <div style="width: 80px; text-align: center; color: #888; font-size: 0.95rem;">${postNum}</div>
                          <div style="flex: 1; min-width: 0; display:flex; align-items:center; gap:8px; padding-left: 20px;">
                              <span id="postLockIcon-${postIndex}" style="font-size:0.9rem; color:#888; ${isLocked ? '' : 'display:none;'}">🔒</span>
                              <span id="postTitle-${postIndex}" style="font-weight: 500; font-size: 1rem; color: #111; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${titleText}</span>
                          </div>
                          <div style="width: 120px; flex-shrink: 0; text-align: center; color: #555; font-size: 0.95rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${post.author}</div>
                          <div style="width: 120px; flex-shrink: 0; text-align: center; color: #888; font-size: 0.95rem;">${dateOnly}</div>
                          <div id="postViews-${postIndex}" style="width: 80px; flex-shrink: 0; text-align: center; color: #888; font-size: 0.95rem;">${viewsCount}</div>
                      </div>
                      
                      <div id="postBodyWrapper-${postIndex}" style="display: none; padding: 25px; background: #fdfdfd; border-bottom: 2px solid #eaeaea;">
                          <div id="lockNotice-${postIndex}" style="${isLocked ? 'display: flex;' : 'display: none;'} flex-direction:column; align-items: center; justify-content: center; gap: 10px; cursor: pointer; padding: 40px 0; background: #f0f0f0; border-radius: 6px;" onclick="unlockSecretPost(${postIndex})">
                              <span style="font-size:2rem;">🔒</span> 
                              <span style="color:#555; font-size:0.95rem;">비밀글입니다. (클릭하여 비밀번호 입력)</span>
                          </div>

                          <div id="postBody-${postIndex}" style="${isLocked ? 'display: none;' : 'display: block;'}">
                             <div class="post-content" style="margin-bottom:30px; font-size:1.05rem;">${post.content}</div>
                             <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:15px; border-top:1px dashed #ddd; padding-top:15px;">
                                 <button type="button" class="reply-btn" onclick="toggleReplyForm(${postIndex})">답글 달기</button>
                                 ${adminPostControls}
                             </div>
                             ${repliesHtml}
                             <div class="reply-form" id="replyForm-${postIndex}">
                                 <div style="display:flex; gap:10px;">
                                     <input type="text" id="replyName-${postIndex}" placeholder="이름" style="flex:1; padding:10px; border:1px solid #ddd; border-radius:6px;">
                                 </div>
                                 <textarea id="replyContent-${postIndex}" rows="2" placeholder="답글 내용" style="padding:10px; border:1px solid #ddd; border-radius:6px;"></textarea>
                                 <button type="button" class="btn btn-primary" onclick="submitReply(${postIndex})" style="padding:8px 15px; font-size:0.85rem; align-self:flex-start;">답글 등록</button>
                             </div>
                          </div>
                      </div>
                 `;
                 boardList.prepend(postEl);
             });
        };

        window.toggleReplyForm = (index) => {
            const form = document.getElementById(`replyForm-${index}`);
            form.classList.toggle('active');
        };

        window.submitReply = (index) => {
            const nameInput = document.getElementById(`replyName-${index}`);
            const contentInput = document.getElementById(`replyContent-${index}`);
            
            if (!nameInput.value || !contentInput.value) {
                alert('이름과 내용을 모두 입력해주세요.');
                return;
            }

            if (!posts[index].replies) {
                posts[index].replies = [];
            }

            posts[index].replies.push({
                author: nameInput.value,
                content: contentInput.value,
                date: new Date().toLocaleString('ko-KR')
            });

            savePosts();
            renderPosts();
        };

        boardForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('boardName').value;
            const email = document.getElementById('boardEmail').value;
            const content = document.getElementById('boardMessage').value;
            const isSecret = document.getElementById('boardSecret') ? document.getElementById('boardSecret').checked : false;
            const secretPw = isSecret ? document.getElementById('boardSecretPw').value : '';

            if (isSecret && !secretPw) {
                alert('비밀글로 작성하시려면 비밀번호를 입력해주세요.');
                return;
            }

            posts.push({
                author: name,
                email: email,
                content: content,
                date: new Date().toLocaleString('ko-KR'),
                isSecret: isSecret,
                secretPw: secretPw,
                replies: []
            });

            savePosts();
            renderPosts();
            boardForm.reset();
            const pwField = document.getElementById('boardSecretPw');
            if(pwField) pwField.style.display = 'none';
            
            boardForm.style.display = 'none';
            if (showFormBtn) showFormBtn.style.display = 'inline-block';
        });

        // Initial render
        renderPosts();
    }
});
