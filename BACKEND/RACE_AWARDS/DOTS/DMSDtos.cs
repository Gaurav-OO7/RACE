using Newtonsoft.Json;
using System.Text.Json.Serialization;

namespace RACE_AWARDS.DOTS
{
    public class DMSDtos
    {
        public class TokenApiResp
        {
            public string? key { get; set; }
            public string? result { get; set; }
            public bool IsSuccess { get; set; }
            public string? message { get; set; }
        }
        //public class DocumentMappingDto
        //{
        //    public string? UserId { get; set; }
        //    public string? RequestId { get; set; }
        //    //public string? DocumentId { get; set; }
        //    public string? FileInfoDT { get; set; }
        //    public string? DocumentName { get; set; }
        //    public string? DocumentType { get; set; }
        //    public string? OrderNo { get; set; }
        //    public string? EntryBy { get; set; }
        //    public string? AppSource { get; set; }
        //    public string? Application { get; set; }
        //}

        public class DocumentMappingDto
        {
            [JsonPropertyName("userId")]
            public string? UserId { get; set; }

            [JsonPropertyName("fileInfoDT")]
            public string? FileInfoDT { get; set; }

            [JsonPropertyName("documentName")]
            public string? DocumentName { get; set; }

            [JsonPropertyName("documentType")]
            public string? DocumentType { get; set; }

            [JsonPropertyName("entryBy")]
            public string? EntryBy { get; set; }

            [JsonPropertyName("application")]
            public string? Application { get; set; }
        }

        public class fileUpload
        {
            public string? FileInfoDT { get; set; }
            //public string? FileName { get; set; }
            public string? UserId { get; set; }

            public string? RequestId { get; set; }
            //public string? DocumentId { get; set; }
            public string? DocumentName { get; set; }
            public string? DocumentType { get; set; }
            public string? OrderNo { get; set; }
            public string? EntryBy { get; set; }
            public string? AppSource { get; set; }
            public string? Application { get; set; }
        }
        public class DocumentUploadModel
        {
            public string? DocumentName { get; set; }
            public IFormFile FileInfo { get; set; }
            public int DocumentAccessScope { get; set; }
            public int DocumentCategory { get; set; }
        }

        public class getfile
        {
            public string? DocumentID { get; set; }
            public string? UserId { get; set; }
        }

        public class ApiResp
        {
            public bool IsSuccess { get; set; }
            public string? message { get; set; }
            public object? data { get; set; }
        }
        public class Token
        {
            public string? UserId { get; set; }
            public string? Key { get; set; }
            public string? KeySource { get; set; }
            public string? Application { get; set; }
        }
    }
}
