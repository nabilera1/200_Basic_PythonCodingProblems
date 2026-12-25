# 기초 문법 한눈에

제1부 열 단원에서 쓰는 문법을 모았습니다. 외우려 하지 말고, 풀다가 생각나지 않을 때 찾아보십시오.

## 자료형과 변환

```python
type(3), type(3.0), type("3"), type(True)   # int, float, str, bool
int("42"), float("3.5"), str(42)            # 글자와 수를 오간다
int(3.9)                                    # 3 (버림)
round(3.14159, 2)                           # 3.14
```

## 셈

| 기호 | 뜻 | 예 |
|---|---|---|
| `/` | 나눗셈 (늘 실수) | `7 / 2` → `3.5` |
| `//` | 몫 | `7 // 2` → `3` |
| `%` | 나머지 | `7 % 2` → `1` |
| `**` | 거듭제곱 | `2 ** 10` → `1024` |
| `divmod(a, b)` | 몫과 나머지를 함께 | `divmod(7, 2)` → `(3, 1)` |

음수에서는 조심해야 합니다. 파이썬의 `//`는 언제나 작은 쪽으로 내리므로 `-7 // 2`는 `-4`이고, `-7 % 2`는 `1`입니다.

## 조건문

```python
score = 85
if score >= 90:
    print("A")
elif score >= 80:      # 앞의 조건이 거짓일 때만 살펴본다
    print("B")
else:
    print("C")

if 0 <= score <= 100 and score % 5 == 0:   # 연쇄 비교와 and
    print("5점 단위 점수")
```

## 반복문

```python
for i in range(5):          # 0 1 2 3 4
    print(i)
for i in range(2, 11, 2):   # 2 4 6 8 10
    print(i)
for i in range(5, 0, -1):   # 5 4 3 2 1
    print(i)

n = 100
while n > 1:
    n //= 2
    if n == 12:
        continue            # 이번 바퀴의 나머지를 건너뛴다
    if n < 5:
        break               # 반복을 완전히 빠져나온다
```

### 외워 둘 만한 네 가지 틀

```python
nums = [3, 8, 2, 9, 4]

total = 0                   # 1. 누적: 모두 더하기
for x in nums:
    total += x

count = 0                   # 2. 세기: 조건에 맞는 것의 개수
for x in nums:
    if x % 2 == 0:
        count += 1

best = nums[0]              # 3. 최댓값: 첫 자료로 시작해 갈아 치우기
for x in nums:
    if x > best:
        best = x

found = False               # 4. 찾기: 있으면 깃발을 올리고 멈추기
for x in nums:
    if x == 9:
        found = True
        break

print(total, count, best, found)   # 26 3 9 True
```

## 문자열

```python
s = "Python"
s[0], s[-1], len(s)      # 'P', 'n', 6
s[1:4]                   # 'yth'  (4번 글자는 포함하지 않는다)
s[::-1]                  # 'nohtyP'
"th" in s                # True
ord("A"), chr(65)        # 65, 'A'
```

| 메서드 | 하는 일 |
|---|---|
| `s.lower()`, `s.upper()` | 소문자로, 대문자로 |
| `s.strip()` | 앞뒤 공백 없애기 |
| `s.split()`, `s.split("-")` | 나누기 |
| `"-".join(목록)` | 이어 붙이기 |
| `s.replace(a, b)` | a를 모두 b로 바꾼 새 문자열 |
| `s.count(a)`, `s.find(a)` | 개수, 처음 나오는 위치(없으면 -1) |
| `s.isdigit()`, `s.isalpha()` | 숫자로만, 글자로만 이루어졌는지 |

## 리스트 맛보기

```python
nums = [3, 1, 2]
nums.append(5)           # [3, 1, 2, 5]
sum(nums), max(nums), min(nums), len(nums)   # 11, 5, 1, 4
sorted(nums)             # [1, 2, 3, 5] (원래 리스트는 그대로)
for i, x in enumerate(nums):   # 번호와 값을 함께
    print(i, x)
```
