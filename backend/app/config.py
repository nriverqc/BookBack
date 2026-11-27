from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    database_url: str = ""
    direct_url: str = ""
    supabase_url: str = "https://hohbhqdaaolaijsfddzn.supabase.co"
    supabase_anon_key: str = ""
    supabase_service_role_key: str = ""
    travelpayouts_api_token: str = ""
    travelpayouts_marker: str = "740868"
    travelpayouts_trs: str = "540934"
    travelpayouts_klook_program_id: str = "4110"
    travelpayouts_klook_campaign_id: str = "137"
    bitrefill_api_token: str = ""
    bitrefill_api_base_url: str = "https://api.bitrefill.com/v2"
    bitrefill_env: str = "sandbox"
    frontend_origin: str = "http://localhost:3000"


settings = Settings()
