-- Shared SurrealQL helper functions

-- Returns true if $url is a safe http(s) URL or single-slash relative path.
-- Pass $allow_empty = true for optional/nullable URL fields.
DEFINE FUNCTION OVERWRITE fn::is_safe_url($url: option<string>, $allow_empty: bool) -> bool {
  IF $url == NONE {
    RETURN $allow_empty;
  };
  LET $trimmed = string::trim($url);
  IF $trimmed == '' {
    RETURN $allow_empty;
  };
  RETURN string::starts_with($trimmed, 'https://')
    OR string::starts_with($trimmed, 'http://')
    OR (string::starts_with($trimmed, '/') AND !string::starts_with($trimmed, '//'));
} PERMISSIONS FULL;
