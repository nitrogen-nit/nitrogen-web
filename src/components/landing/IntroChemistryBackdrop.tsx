export function IntroChemistryBackdrop() {
  return (
    <div className="intro-chem-backdrop" aria-hidden="true">
      <svg
        className="intro-chem-svg"
        width="100%"
        height="100%"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="nitrogen-chem-grid"
            width="360"
            height="280"
            patternUnits="userSpaceOnUse"
          >
            {/* Ô nguyên tố 1: 7 N (nhấn nhẹ xanh Nitrogen) */}
            <g transform="translate(24, 20)" opacity="0.24">
              <rect
                x="0"
                y="0"
                width="46"
                height="46"
                fill="none"
                stroke="#63DEAF"
                strokeWidth="1"
              />
              <text
                x="6"
                y="13"
                fill="#63DEAF"
                fontSize="9"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                7
              </text>
              <text
                x="23"
                y="34"
                textAnchor="middle"
                fill="#63DEAF"
                fontSize="17"
                fontWeight="700"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                N
              </text>
            </g>

            {/* Ô nguyên tố 2: 1 H */}
            <g transform="translate(154, 48)" opacity="0.14">
              <rect
                x="0"
                y="0"
                width="42"
                height="42"
                fill="none"
                stroke="#9AB0C6"
                strokeWidth="1"
              />
              <text
                x="5"
                y="12"
                fill="#9AB0C6"
                fontSize="8.5"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                1
              </text>
              <text
                x="21"
                y="31"
                textAnchor="middle"
                fill="#9AB0C6"
                fontSize="16"
                fontWeight="600"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                H
              </text>
            </g>

            {/* Sơ đồ lục giác phân tử mảnh */}
            <g transform="translate(262, 26)" opacity="0.16">
              <polygon
                points="28,4 49,16 49,40 28,52 7,40 7,16"
                fill="none"
                stroke="#8EA4BA"
                strokeWidth="1"
              />
              <line x1="28" y1="11" x2="43" y2="20" stroke="#63DEAF" strokeWidth="0.9" />
              <line x1="43" y1="36" x2="28" y2="45" stroke="#63DEAF" strokeWidth="0.9" />
              <line x1="13" y1="20" x2="13" y2="36" stroke="#63DEAF" strokeWidth="0.9" />
              <circle cx="28" cy="4" r="2.2" fill="#8EA4BA" />
              <circle cx="49" cy="40" r="2.2" fill="#8EA4BA" />
              <circle cx="7" cy="40" r="2.2" fill="#8EA4BA" />
            </g>

            {/* Ô nguyên tố 3: 8 O */}
            <g transform="translate(278, 146)" opacity="0.15">
              <rect
                x="0"
                y="0"
                width="44"
                height="44"
                fill="none"
                stroke="#9AB0C6"
                strokeWidth="1"
              />
              <text
                x="6"
                y="12"
                fill="#9AB0C6"
                fontSize="8.5"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                8
              </text>
              <text
                x="22"
                y="32"
                textAnchor="middle"
                fill="#9AB0C6"
                fontSize="16"
                fontWeight="600"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                O
              </text>
            </g>

            {/* Quỹ đạo nguyên tử tối giản */}
            <g transform="translate(56, 152)" opacity="0.15">
              <ellipse
                cx="26"
                cy="24"
                rx="24"
                ry="9"
                transform="rotate(-28 26 24)"
                fill="none"
                stroke="#8EA4BA"
                strokeWidth="1"
              />
              <ellipse
                cx="26"
                cy="24"
                rx="24"
                ry="9"
                transform="rotate(28 26 24)"
                fill="none"
                stroke="#8EA4BA"
                strokeWidth="1"
              />
              <circle cx="26" cy="24" r="2.6" fill="#63DEAF" />
            </g>

            {/* Ô nguyên tố 4: 6 C */}
            <g transform="translate(174, 184)" opacity="0.14">
              <rect
                x="0"
                y="0"
                width="44"
                height="44"
                fill="none"
                stroke="#9AB0C6"
                strokeWidth="1"
              />
              <text
                x="6"
                y="12"
                fill="#9AB0C6"
                fontSize="8.5"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                6
              </text>
              <text
                x="22"
                y="32"
                textAnchor="middle"
                fill="#9AB0C6"
                fontSize="16"
                fontWeight="600"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                C
              </text>
            </g>

            {/* Ký hiệu công thức mờ nhỏ */}
            <g opacity="0.13" fill="#9AB0C6" fontFamily="IBM Plex Sans, system-ui, sans-serif" fontSize="11">
              <text x="108" y="128">NH₃</text>
              <text x="234" y="114">H₂O</text>
              <text x="34" y="252">CH₄</text>
              <text x="296" y="252">CO₂</text>
            </g>

            {/* Ô nguyên tố 5: 11 Na (nhẹ ở góc dưới giữa) */}
            <g transform="translate(100, 224)" opacity="0.12">
              <rect
                x="0"
                y="0"
                width="38"
                height="38"
                fill="none"
                stroke="#8EA4BA"
                strokeWidth="1"
              />
              <text
                x="4.5"
                y="11"
                fill="#8EA4BA"
                fontSize="8"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                11
              </text>
              <text
                x="19"
                y="28"
                textAnchor="middle"
                fill="#8EA4BA"
                fontSize="13.5"
                fontWeight="600"
                fontFamily="IBM Plex Sans, system-ui, sans-serif"
              >
                Na
              </text>
            </g>
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#nitrogen-chem-grid)" />
      </svg>

      {/* Mặt nạ dịu ở vùng trung tâm để làm nổi bật logo Nitrogen và phân tử 3D NH3 */}
      <div className="intro-chem-vignette" />
    </div>
  );
}

