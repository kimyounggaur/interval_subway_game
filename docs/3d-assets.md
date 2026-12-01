# 3D 에셋 적용 자료

제작된 `Interval_Subway_3D_Assets.zip`의 에셋 29종을 웹 게임용으로 준비했다. 원본 GLB를 그대로 복사했으며, PNG 렌더는 투명 여백을 자르고 WebP로 변환했다.

- 원본 파일은 [Interval_Subway_3D_Assets.zip](https://chatgpt.com/library?file_id=libfile_fde3_f-7c6d61f3c934819190da6b35d79f292a_92460b995f488191a76771d45bb40546&account_id=personal)이다.
- 원본 압축파일 SHA-256은 `6a61982aaea0bea48a51fda53a19eab7dc6787f013bfb8818bc8ef6ae2c85db7`이다.
- 입체 모델 경로는 `/models/subway/{id}.glb`이며, glTF 2.0, Y축 위쪽, 바닥 중앙 원점 기준이다. 재질과 텍스처가 파일 안에 포함된다.
- 렌더 이미지 경로는 `/remaster3d/{id}.webp`이다. 각 모델은 화면에 맞춰 따로 촬영했으므로 이미지 간 크기 비율은 모델의 실제 비율과 다르다.
- 캐릭터와 열차는 고정 포즈로 제작했다.
- 승차권과 접이식 노선도의 표기는 장식용이다. 실제 도수, 성질, 정답과 학습 결과는 게임 엔진의 텍스트와 악보로 표시한다.

## 파일 매핑

| 에셋 | 파일 ID | WebP 크기 | GLB | WebP | 삼각형 |
| --- | --- | --- | ---: | ---: | ---: |
| 친구 열차 | `friendly_train` | 932 × 744 | 1930.5 KiB | 87.1 KiB | 41,020 |
| 역무원 | `station_conductor` | 284 × 700 | 1083.1 KiB | 35.3 KiB | 37,406 |
| 여행자 | `traveler` | 256 × 700 | 1364.6 KiB | 35.9 KiB | 44,220 |
| 역사 외관 | `station_exterior` | 932 × 544 | 1433.1 KiB | 89.8 KiB | 21,804 |
| 지하 승강장 | `station_platform` | 932 × 630 | 1399.6 KiB | 103.8 KiB | 21,980 |
| 조명 기둥 | `cast_iron_column` | 250 × 512 | 1490.9 KiB | 22.8 KiB | 22,752 |
| 지하철 입구 | `metro_entrance` | 512 × 489 | 2746.5 KiB | 47.0 KiB | 49,048 |
| 승강장 벤치 | `platform_bench` | 512 × 340 | 454.1 KiB | 43.8 KiB | 10,736 |
| 역 시계 | `station_clock` | 209 × 512 | 2004.7 KiB | 20.4 KiB | 34,192 |
| 매표소 | `ticket_booth` | 341 × 512 | 2689.0 KiB | 33.9 KiB | 42,840 |
| 개찰구 | `turnstile` | 512 × 381 | 566.5 KiB | 29.5 KiB | 9,632 |
| 호루라기 | `conductor_whistle` | 512 × 263 | 331.4 KiB | 27.5 KiB | 7,424 |
| 여행 메달 | `journey_medal` | 331 × 512 | 166.6 KiB | 26.0 KiB | 2,554 |
| 오일 랜턴 | `oil_lantern` | 299 × 512 | 294.3 KiB | 32.1 KiB | 7,716 |
| 신호기 | `railway_signal` | 225 × 512 | 407.3 KiB | 21.5 KiB | 11,556 |
| 노선도 | `route_map` | 512 × 360 | 493.8 KiB | 36.2 KiB | 12,740 |
| 역 표지판 | `station_sign` | 512 × 418 | 358.8 KiB | 45.7 KiB | 8,992 |
| 검표 도장 | `ticket_stamp` | 512 × 508 | 356.0 KiB | 46.3 KiB | 6,672 |
| 승차권 | `transit_ticket` | 512 × 255 | 583.3 KiB | 26.0 KiB | 11,280 |
| 여행 가방 | `travel_suitcase` | 512 × 464 | 1732.1 KiB | 34.9 KiB | 29,876 |
| 뒤로 버튼 | `ui_back` | 511 × 512 | 551.5 KiB | 37.2 KiB | 9,644 |
| 노선 배지 | `ui_badge` | 511 × 512 | 1009.5 KiB | 41.3 KiB | 16,756 |
| 걸이식 간판 | `ui_hanging_sign` | 512 × 258 | 1023.5 KiB | 19.9 KiB | 16,564 |
| 잠금 표시 | `ui_lock` | 428 × 512 | 877.8 KiB | 27.0 KiB | 13,728 |
| 안내 패널 | `ui_panel` | 512 × 249 | 884.7 KiB | 16.9 KiB | 14,000 |
| 시작 버튼 | `ui_play` | 511 × 512 | 409.8 KiB | 36.9 KiB | 7,468 |
| 룰북 | `ui_rulebook` | 512 × 365 | 438.2 KiB | 20.9 KiB | 7,576 |
| 보상 별 | `ui_star` | 512 × 494 | 276.7 KiB | 30.7 KiB | 4,212 |
| 승차권 패널 | `ui_ticket_panel` | 512 × 225 | 1248.0 KiB | 19.0 KiB | 19,008 |

GLB 전체는 27.94 MiB, WebP 전체는 1.07 MiB다. 입체 장면은 사용되는 모델만 요청하며, 나머지는 렌더 이미지로 표시할 수 있다.

## 파일 검사

29개 모델과 렌더 이미지의 ID 일치, 원본 GLB SHA-256 일치, GLB 헤더와 버퍼 범위, 자체 포함된 텍스처, 유한한 좌표 배열, 삼각형 인덱스 범위, WebP RGBA와 투명 알파를 확인했다. 브라우저 QA 결과와 배포 상태는 별도 검증 기록에 남긴다.
