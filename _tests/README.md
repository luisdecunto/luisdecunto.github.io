Browser tests for Al Dente. The underscore keeps this folder off the website.

    npm i playwright        # once, anywhere above this folder
    node _tests/run.js      # all of them, on a throwaway browser profile
    node _tests/run.js 04   # only those whose name starts with 04
    node _tests/run.js --root /path/to/another/copy

They never touch a real save. Most start from a prepared journey and then use the real buttons.
