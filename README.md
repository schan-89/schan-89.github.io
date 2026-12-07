# 작은숲의 블로그

지원금·세금·특허·상표 같은 실무 행정 정보를 공식 자료로 확인해 정리하는 블로그입니다.
GitHub Pages + Jekyll로 돌아가고, 글은 마크다운 파일 하나로 쌓입니다.

- 주소: https://schan-89.github.io/
- 저장소: https://github.com/schan-89/schan-89.github.io

---

## 글 쓰는 법 (가장 자주 하는 일)

1. `_posts/` 폴더에 파일을 만듭니다. 파일 이름은 **`YYYY-MM-DD-영문슬러그.md`** 형식입니다.
   - 예: `_posts/2026-12-10-특허-연차료-납부.md` → 주소는 `/2026/12/10/특허-연차료-납부/`
   - 파일 이름을 영문으로 쓰면 주소도 영문이 되어 공유하기 편합니다. 예: `2026-12-10-patent-annual-fee.md`
2. 파일 맨 위에 머리말(front matter)을 적습니다.

```yaml
---
title: "특허 연차료 납부 기한과 가산금 (2026년 12월 기준)"
date: 2026-12-10 21:30:00 +0900
categories: [특허·상표·행정]
tags: [특허 연차료, 연차등록료, 특허로]
description: 검색 결과와 공유 카드에 나오는 한두 문장 요약입니다. 보통 결론과 기준일을 넣습니다.
---
```

3. 그 아래에 본문을 마크다운으로 씁니다.
   - 소제목: `## 제목`, `### 소제목`
   - 목록: `- 항목`
   - 굵게: `**강조**`
   - 링크: `[보이는 글](https://주소)`
   - 사진: `![사진 설명](/assets/img/사진파일명.jpg)`
   - 인용: `> 문장`
4. 올리기:

```bash
git add .
git commit -m "글: 특허 연차료 납부 기한과 가산금"
git push
```

푸시하면 GitHub Pages가 1~2분 안에 자동으로 다시 빌드합니다. 따로 배포 명령은 없습니다.

### 사진 넣기
- 사진은 `assets/img/` 에 넣습니다.
- 올리기 전에 긴 쪽 1,200~1,600px로 줄이고, JPEG 품질 80 정도로 압축합니다(장당 200~300KB 권장).
- 파일 이름은 영문·숫자·하이픈으로: `assets/img/patent-fee-01.jpg`
- 본문에는 `![특허보관함 조회 화면](/assets/img/patent-fee-01.jpg)` 처럼 씁니다.
- 사진 아래 설명을 붙이려면:

```html
<figure>
  <img src="/assets/img/patent-fee-01.jpg" alt="특허보관함에서 납부할 연차와 마감일을 조회한 화면">
  <figcaption>특허로 특허보관함에서 확인한 납부 예정 연차</figcaption>
</figure>
```

### 제휴·광고 글일 때
본문 맨 앞에 한 줄을 넣습니다.

```markdown
> 이 글은 ○○의 제안으로 작성했고, 원고료를 받았습니다. 대가의 유무와 관계없이 확인한 내용은 그대로 적었습니다.
```

### 정보 글을 쓸 때
- 글마다 **기준일**을 적습니다. 예: "2026년 12월 7일 기준"
- 근거는 **공식 사이트 원문**으로 확인하고, 본문 끝에 출처 링크를 모아 둡니다.
- 금액·기한이 바뀌면 글 상단에 바뀐 날짜와 내용을 적습니다.

---

## 폴더 구조

| 경로 | 하는 일 |
| --- | --- |
| `_config.yml` | 블로그 이름, 주소, 광고·검색엔진 설정 |
| `_posts/` | 글 (마크다운) |
| `_layouts/` | 페이지 틀 (홈, 글, 일반 페이지, 카테고리) |
| `_includes/` | 머리글·바닥글·검색창·광고 자리·head 추가 코드 |
| `_data/categories.yml` | 카테고리 목록 |
| `assets/css/style.css` | 디자인 (라이트/다크, 모바일 대응) |
| `assets/js/main.js` | 테마 전환, 카테고리 필터, 검색 |
| `assets/img/` | 사진과 파비콘 |
| `about.md`, `privacy.md`, `contact.md` | 소개·개인정보처리방침·문의 |
| `category/` | 카테고리별 글 목록 페이지 |
| `categories/index.html`, `tags/index.html` | 카테고리·태그 모아 보기 |
| `search.json` | 검색용 글 목록 (자동 생성) |
| `robots.txt`, `ads.txt` | 검색 로봇 안내, 애드센스 인증 파일 |
| `sitemap.xml`, `feed.xml` | 자동 생성 (jekyll-sitemap, jekyll-feed) |

---

## 현재 카테고리

| 이름 | slug | 주소 |
| --- | --- | --- |
| 지원금·복지 | subsidy | `/category/subsidy/` |
| 세금·연말정산 | tax | `/category/tax/` |
| 특허·상표·행정 | ip | `/category/ip/` |
| 블로그 안내 | blog | `/category/blog/` |

## 새 카테고리 만들기

1. `_data/categories.yml` 에 항목을 추가합니다.

```yaml
- name: 회사·노무
  slug: labor
  emoji: "🏢"
  description: 근로계약과 회사 실무
```

2. `category/labor.md` 파일을 같은 형식으로 만듭니다.

```yaml
---
layout: category
title: 회사·노무
category_name: 회사·노무
description: 근로계약과 회사 실무
permalink: /category/labor/
---
```

3. 글의 `categories` 값에 새 이름을 그대로 적으면 홈·카테고리·태그에 자동으로 나타납니다.

---

## 커스텀 도메인 연결 (나중에)

1. 저장소 루트에 `CNAME` 파일을 만들고 도메인만 한 줄 적습니다.

```
blog.example.com
```

2. `_config.yml` 의 `url` 을 새 주소로 바꿉니다.

```yaml
url: "https://blog.example.com"
```

3. 도메인 관리 사이트(DNS)에서 `CNAME` 레코드를 `schan-89.github.io` 로 지정합니다.
4. GitHub 저장소 → Settings → Pages 에서 Custom domain을 입력하고 Enforce HTTPS를 켭니다.

`baseurl` 은 비워 둡니다. 그래서 글 주소와 내부 링크는 그대로 동작합니다.

---

## 구글 애드센스 붙이기

1. _config.yml 의 `adsense.client` 에 게시자 ID를 넣습니다.

```yaml
adsense:
  client: "ca-pub-1234567890123456"
  slot_article: "1234567890"
```

2. `ads.txt` 의 주석을 풀고 게시자 ID를 적습니다.

```
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
```

3. 광고 스크립트는 `_includes/head-custom.html` 이 자동으로 `<head>` 에 넣고, 본문 하단 광고는 `_includes/ad-slot.html` 이 그립니다. 값이 비어 있으면 아무것도 나오지 않습니다.
4. 애드센스는 `개인정보처리방침`(privacy.md) 페이지와 `about`, `contact` 페이지가 있어야 심사에 유리합니다. 이미 준비되어 있습니다.

---

## 검색엔진 등록

- **구글 서치콘솔**: `_config.yml` 에서 `# webmaster_verifications:` 두 줄의 주석을 풀고 `google:` 에 인증 코드를 넣습니다. 사이트맵 `https://schan-89.github.io/sitemap.xml` 을 제출합니다.
- **네이버 서치어드바이저**: `naver_site_verification` 에 인증 코드를 넣고 사이트맵을 제출합니다.
- `robots.txt` 는 사이트맵 주소를 자동으로 가리킵니다.

---

## 로컬에서 미리 보기 (선택)

Ruby가 설치되어 있다면:

```bash
bundle install
bundle exec jekyll serve
```

브라우저에서 http://127.0.0.1:4000 을 엽니다. GitHub에 올리지 않고도 모양을 확인할 수 있습니다.

---

## 문제가 생기면

- **글이 안 보임**: 파일 이름이 `_posts/YYYY-MM-DD-이름.md` 형식인지, 머리말의 `date`가 미래 시간이 아닌지 확인합니다.
- **빌드 실패**: 저장소 → Actions 또는 Settings → Pages 의 빌드 기록에 오류 파일과 줄 번호가 나옵니다. 대개 머리말 YAML의 따옴표·들여쓰기 문제입니다.
- **이미지가 깨짐**: 경로가 `/assets/img/파일명` 인지, 대소문자가 정확한지 확인합니다.
